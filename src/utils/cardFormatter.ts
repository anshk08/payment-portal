import type { CardType } from "@/types/payment";

export const formatCardNumber = (value: string): string => {
  const cleaned = value.replace(/\D/g, "");
  const formatted = cleaned.replace(/(\d{4})(?=\d)/g, "$1 ");
  return formatted.slice(0, 19);
};

export const maskCardNumber = (cardNumber: string): string => {
  const cleaned = cardNumber.replace(/\s/g, "");
  if (cleaned.length <= 4) return cleaned;
  const last4 = cleaned.slice(-4);
  return `•••• •••• •••• ${last4}`;
};

export const detectCardType = (cardNumber: string): CardType => {
  const cleaned = cardNumber.replace(/\D/g, "");
  if (!cleaned) return "unknown";

  if (/^3[47]/.test(cleaned)) return "amex";

  if (/^5[1-5]/.test(cleaned)) return "mastercard";
  if (/^2(2[2-9][1-9]|[3-6]\d{2}|7[01]\d|720)/.test(cleaned))
    return "mastercard";

  if (/^4/.test(cleaned)) return "visa";

  return "unknown";
};

export const formatExpiry = (value: string): string => {
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.length === 0) return "";

  if (cleaned.length === 1 && parseInt(cleaned) > 1) {
    return `0${cleaned}/`;
  }

  if (cleaned.length === 2 && parseInt(cleaned) > 12) {
    return `0${cleaned[0]}/${cleaned[1]}`;
  }

  if (cleaned.length <= 2) return cleaned;
  return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
};

export const formatCVV = (value: string, cardType: CardType): string => {
  const cleaned = value.replace(/\D/g, "");
  const maxLength = cardType === "amex" ? 4 : 3;
  return cleaned.slice(0, maxLength);
};
