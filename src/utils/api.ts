import type {
  PaymentPayload,
  PaymentResponse,
  Transaction,
} from "@/types/payment";

const API_TIMEOUT = 6000;

const fetchWithTimeout = (
  url: string,
  options: RequestInit,
  timeout: number = API_TIMEOUT,
): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  return fetch(url, { ...options, signal: controller.signal }).finally(() =>
    clearTimeout(timeoutId),
  );
};

export const processPayment = async (
  payload: PaymentPayload,
): Promise<PaymentResponse> => {
  try {
    const response = await fetchWithTimeout("/api/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data: PaymentResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("timeout");
    }
    throw error;
  }
};

export const getTransactions = async (): Promise<Transaction[]> => {
  try {
    const stored = localStorage.getItem("payment-transactions");
    if (stored) {
      return JSON.parse(stored) ?? [];
    }
    return [];
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return [];
  }
};

export const saveTransaction = async (
  transaction: Transaction,
): Promise<void> => {
  try {
    const stored = localStorage.getItem("payment-transactions");
    const transactions: Transaction[] = stored ? JSON.parse(stored) : [];

    const existingIndex = transactions.findIndex(
      (t) => t.transactionId === transaction.transactionId,
    );

    if (existingIndex !== -1) {
      transactions[existingIndex] = transaction;
    } else {
      transactions.unshift(transaction);
    }

    localStorage.setItem("payment-transactions", JSON.stringify(transactions));
  } catch (error) {
    console.error("Error saving transaction:", error);
  }
};
