"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  formatCardNumber,
  formatExpiry,
  formatCVV,
  detectCardType,
} from "@/utils/cardFormatter";
import {
  validateCardNumber,
  validateExpiry,
  validateCVV,
  validateCardholder,
  validateAmount,
} from "@/utils/cardValidator";
import { processPayment, saveTransaction } from "@/utils/api";
import { usePaymentStore } from "@/store/paymentStore";
import type { FormData, FormErrors } from "@/types/payment";
import { toast } from "sonner";

interface PaymentFormProps {
  onSuccess?: () => void;
  onFormDataChange?: (data: FormData) => void;
  onTabChange?: (tab: string) => void;
}

export default function PaymentForm({
  onSuccess,
  onFormDataChange,
  onTabChange,
}: PaymentFormProps) {
  const [formData, setFormData] = useState<FormData>({
    cardholder: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    amount: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const {
    status,
    currentTransactionId,
    attempts,
    failureReason,
    setStatus,
    setCurrentTransactionId,
    setErrorMessage,
    setFailureReason,
    incrementAttempts,
    resetAttempts,
    addTransaction,
  } = usePaymentStore();

  const validateField = useCallback(
    (field: string, value: string): string => {
      switch (field) {
        case "cardholder":
          return validateCardholder(value)
            ? ""
            : "Name must be 2-100 characters";
        case "cardNumber":
          return validateCardNumber(value) ? "" : "Card number is incomplete";
        case "expiry":
          return validateExpiry(value) ? "" : "Invalid or expired date";
        case "cvv":
          const cardType = detectCardType(formData.cardNumber);
          return validateCVV(value, cardType)
            ? ""
            : `CVV must be ${cardType === "amex" ? "4" : "3"} digits`;
        case "amount":
          return validateAmount(value) ? "" : "Invalid amount";
        default:
          return "";
      }
    },
    [formData.cardNumber],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      let formattedValue = value;

      if (name === "cardNumber") {
        formattedValue = formatCardNumber(value);
      } else if (name === "expiry") {
        formattedValue = formatExpiry(value);
      } else if (name === "cvv") {
        const cardType = detectCardType(formData.cardNumber);
        formattedValue = formatCVV(value, cardType);
      } else if (name === "amount") {
        formattedValue = value.replace(/[^0-9.]/g, "");
      }

      const newFormData = { ...formData, [name]: formattedValue };
      setFormData(newFormData);
      onFormDataChange?.(newFormData);

      if (touched[name]) {
        const error = validateField(name, formattedValue);
        setErrors((prev) => ({ ...prev, [name]: error }));
      }
    },
    [formData, onFormDataChange, touched, validateField],
  );

  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));

      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    },
    [validateField],
  );

  const isFormValid =
    !Object.values(errors).some(Boolean) &&
    Object.keys(formData).every((key) => {
      return formData[key as keyof FormData].toString().trim() !== "";
    });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isFormValid) {
      toast.error("Please fill in all fields correctly");
      return;
    }

    if (attempts >= 3) {
      setErrorMessage("Maximum retry attempts exceeded");
      return;
    }

    let transactionId = currentTransactionId;
    if (!transactionId) {
      transactionId = crypto.randomUUID();
      setCurrentTransactionId(transactionId);
    }

    setStatus("processing");
    setErrorMessage(null);
    setFailureReason(null);
    incrementAttempts();

    try {
      const paymentPayload = {
        transactionId,
        cardholder: formData.cardholder,
        cardNumber: formData.cardNumber.replace(/\s/g, ""),
        expiry: formData.expiry,
        cvv: formData.cvv,
        amount: parseFloat(formData.amount),
      };

      const response = await processPayment(paymentPayload);

      if (response.success) {
        setStatus("success");

        const transaction = {
          transactionId,
          cardholder: formData.cardholder,
          cardNumber: formData.cardNumber.replace(/\s/g, ""),
          amount: parseFloat(formData.amount),
          status: "Success" as const,
          timestamp: new Date().toISOString(),
          attempts,
        };

        await saveTransaction(transaction);
        addTransaction(transaction);

        toast.success(response.message || "Payment successful!");
        resetAttempts();
        setCurrentTransactionId(null);

        setFormData({
          cardholder: "",
          cardNumber: "",
          expiry: "",
          cvv: "",
          amount: "",
        });
        setErrors({});
        setTouched({});

        onSuccess?.();

        onTabChange?.("transactions");
        setStatus("idle");
      } else {
        setStatus("failed");
        setFailureReason(response.reason || "Payment declined");

        const transaction = {
          transactionId,
          cardholder: formData.cardholder,
          cardNumber: formData.cardNumber.replace(/\s/g, ""),
          amount: parseFloat(formData.amount),
          status: "Failed" as const,
          timestamp: new Date().toISOString(),
          attempts,
        };

        await saveTransaction(transaction);
        addTransaction(transaction);

        if (attempts < 3) {
          toast.error(`Payment failed: ${response.reason}`);
        } else {
          toast.error("Payment failed after 3 attempts");
          resetAttempts();
          setCurrentTransactionId(null);
        }
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      if (errorMessage === "timeout") {
        setStatus("timeout");
        setErrorMessage("Payment request timed out. Please try again.");
      } else {
        setStatus("failed");
        setErrorMessage("Network error. Please check your connection.");
      }

      toast.error(
        errorMessage === "timeout" ? "Request timed out" : "Network error",
      );

      if (attempts >= 3) {
        resetAttempts();
        setCurrentTransactionId(null);
      }
    }
  };

  const canRetry = status === "failed" && attempts < 3;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="cardholder"
          className="block text-sm font-medium text-foreground mb-2"
        >
          Cardholder Name
        </label>
        <Input
          id="cardholder"
          name="cardholder"
          value={formData.cardholder}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder="John Doe"
          disabled={status === "processing"}
          aria-describedby={errors.cardholder ? "cardholder-error" : undefined}
          className={
            errors.cardholder && touched.cardholder
              ? "border-red-500"
              : "bg-background border-border"
          }
        />
        {errors.cardholder && touched.cardholder && (
          <p id="cardholder-error" className="text-sm text-destructive mt-1">
            {errors.cardholder}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="cardNumber"
          className="block text-sm font-medium text-foreground mb-2"
        >
          Card Number
        </label>
        <Input
          id="cardNumber"
          name="cardNumber"
          value={formData.cardNumber}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder="1234 5678 9012 3456"
          disabled={status === "processing"}
          aria-describedby={errors.cardNumber ? "cardNumber-error" : undefined}
          className={
            errors.cardNumber && touched.cardNumber
              ? "border-red-500"
              : "bg-background border-border"
          }
        />
        {errors.cardNumber && touched.cardNumber && (
          <p id="cardNumber-error" className="text-sm text-destructive mt-1">
            {errors.cardNumber}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="expiry"
            className="block text-sm font-medium text-foreground mb-2"
          >
            Expiry (MM/YY)
          </label>
          <Input
            id="expiry"
            name="expiry"
            value={formData.expiry}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="MM/YY"
            disabled={status === "processing"}
            aria-describedby={errors.expiry ? "expiry-error" : undefined}
            className={
              errors.expiry && touched.expiry
                ? "border-red-500"
                : "bg-background border-border"
            }
          />
          {errors.expiry && touched.expiry && (
            <p id="expiry-error" className="text-sm text-destructive mt-1">
              {errors.expiry}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="cvv"
            className="block text-sm font-medium text-foreground mb-2"
          >
            CVV
          </label>
          <Input
            id="cvv"
            name="cvv"
            value={formData.cvv}
            onChange={handleInputChange}
            onBlur={handleBlur}
            placeholder="3 digits"
            maxLength={4}
            disabled={status === "processing"}
            aria-describedby={errors.cvv ? "cvv-error" : undefined}
            className={
              errors.cvv && touched.cvv
                ? "border-red-500"
                : "bg-background border-border"
            }
          />
          {errors.cvv && touched.cvv && (
            <p id="cvv-error" className="text-sm text-destructive mt-1">
              {errors.cvv}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-foreground mb-2"
        >
          Amount (₹)
        </label>
        <Input
          id="amount"
          name="amount"
          type="text"
          value={formData.amount}
          onChange={handleInputChange}
          onBlur={handleBlur}
          placeholder="100.00"
          disabled={status === "processing"}
          aria-describedby={errors.amount ? "amount-error" : undefined}
          className={
            errors.amount && touched.amount
              ? "border-red-500"
              : "bg-background border-border"
          }
        />
        {errors.amount && touched.amount && (
          <p id="amount-error" className="text-sm text-destructive mt-1">
            {errors.amount}
          </p>
        )}
      </div>

      {status === "failed" && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-900 font-medium">
            Payment Failed: {failureReason}
          </p>
          {attempts < 3 && (
            <p className="text-xs text-red-700 mt-0.5">
              Attempt {attempts} of 3
            </p>
          )}
        </div>
      )}

      {status === "timeout" && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-900 font-medium">
            Request Timed Out. Please try again.
          </p>
        </div>
      )}

      <Button
        type="submit"
        disabled={
          !isFormValid ||
          status === "processing" ||
          (status === "failed" && attempts >= 3)
        }
        className="w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg transition-colors text-sm"
      >
        {status === "processing" && (
          <>
            <Spinner className="w-4 h-4 mr-2" />
            Processing...
          </>
        )}
        {status !== "processing" && canRetry && `Retry (${attempts}/3)`}
        {status !== "processing" && !canRetry && "Pay Now"}
      </Button>
    </form>
  );
}
