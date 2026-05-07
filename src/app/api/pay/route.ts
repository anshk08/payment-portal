import type { PaymentResponse } from "@/types/payment";

const transactionStore = new Map();

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = await request.json();

    const { transactionId } = payload;

    await new Promise((resolve) => setTimeout(resolve, 800));

    const random = Math.random();

    if (random < 0.6) {
      const response: PaymentResponse = {
        success: true,
        transactionId,
        message: "Payment processed successfully",
      };

      transactionStore.set(transactionId, {
        ...payload,
        status: "Success",
        timestamp: new Date().toISOString(),
      });

      return Response.json(response);
    }

    if (random < 0.85) {
      const failureReasons = [
        "Insufficient funds",
        "Card declined",
        "Invalid card details",
        "Transaction limit exceeded",
      ];
      const reason =
        failureReasons[Math.floor(Math.random() * failureReasons.length)];

      const response: PaymentResponse = {
        success: false,
        transactionId,
        reason,
      };

      transactionStore.set(transactionId, {
        ...payload,
        status: "Failed",
        timestamp: new Date().toISOString(),
      });

      return Response.json(response, { status: 400 });
    }

    await new Promise((resolve) => setTimeout(resolve, 8000));

    return Response.json(
      { success: false, transactionId, reason: "Timeout" },
      { status: 504 },
    );
  } catch {
    return Response.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
