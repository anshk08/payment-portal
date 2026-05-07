export type PaymentStatus =
  | "idle"
  | "processing"
  | "success"
  | "failed"
  | "timeout";
export type CardType = "visa" | "mastercard" | "amex" | "unknown";

export interface PaymentPayload {
  transactionId: string;
  cardholder: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: number;
}

export interface PaymentResponse {
  success: boolean;
  transactionId: string;
  message?: string;
  reason?: string;
}

export interface Transaction {
  transactionId: string;
  cardholder: string;
  cardNumber: string;
  amount: number;
  status: "Success" | "Failed";
  timestamp: string;
  attempts: number;
}

export interface FormErrors {
  cardholder?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  amount?: string;
}

export interface FormData {
  cardholder: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  amount: string;
}
