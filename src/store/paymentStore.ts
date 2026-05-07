import { create } from "zustand";
import type { PaymentStatus, Transaction } from "@/types/payment";

interface PaymentState {
  status: PaymentStatus;
  currentTransactionId: string | null;
  errorMessage: string | null;
  failureReason: string | null;
  attempts: number;
  transactions: Transaction[];

  setStatus: (status: PaymentStatus) => void;
  setCurrentTransactionId: (id: string | null) => void;
  setErrorMessage: (message: string | null) => void;
  setFailureReason: (reason: string | null) => void;
  incrementAttempts: () => void;
  resetAttempts: () => void;
  addTransaction: (transaction: Transaction) => void;
  setTransactions: (transactions: Transaction[]) => void;
  reset: () => void;
}

export const usePaymentStore = create<PaymentState>((set) => ({
  status: "idle",
  currentTransactionId: null,
  errorMessage: null,
  failureReason: null,
  attempts: 0,
  transactions: [],

  setStatus: (status) => set({ status }),
  setCurrentTransactionId: (id) => set({ currentTransactionId: id }),
  setErrorMessage: (message) => set({ errorMessage: message }),
  setFailureReason: (reason) => set({ failureReason: reason }),
  incrementAttempts: () => set((state) => ({ attempts: state.attempts + 1 })),
  resetAttempts: () => set({ attempts: 0 }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [transaction, ...state.transactions],
    })),
  setTransactions: (transactions) => set({ transactions }),
  reset: () =>
    set({
      status: "idle",
      currentTransactionId: null,
      errorMessage: null,
      failureReason: null,
      attempts: 0,
    }),
}));
