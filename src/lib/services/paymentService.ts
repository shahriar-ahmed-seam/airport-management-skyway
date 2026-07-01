import { isMockMode } from "@/lib/utils";

// =====================================================
// Payment Service - Stripe + Mock
// =====================================================

export interface PaymentResult {
  success: boolean;
  sessionId?: string;
  error?: string;
}

function delay(ms: number = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Process payment for a booking.
 * In mock mode, simulates a 3-second Stripe checkout flow.
 * In production, creates a real Stripe Checkout session.
 */
export async function processPayment(
  amount: number,
  flightNumber: string,
  seatNumber: string,
  passengerName: string
): Promise<PaymentResult> {
  if (isMockMode()) {
    // Simulate payment processing phases
    await delay(1500); // "Connecting to payment gateway"
    await delay(1000); // "Processing payment"
    await delay(500);  // "Confirming"

    // 95% success rate for realistic feel
    const success = Math.random() > 0.05;
    if (!success) {
      return {
        success: false,
        error: "Payment declined. Please try a different card.",
      };
    }

    return {
      success: true,
      sessionId: `mock_cs_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
    };
  }

  // Real Stripe implementation
  try {
    const response = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // Stripe uses cents
        flightNumber,
        seatNumber,
        passengerName,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return { success: false, error: data.error || "Payment failed" };
    }

    return { success: true, sessionId: data.sessionId };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Payment failed",
    };
  }
}

/**
 * Verify payment status
 */
export async function verifyPayment(sessionId: string): Promise<boolean> {
  if (isMockMode()) {
    await delay(300);
    return sessionId.startsWith("mock_cs_");
  }

  try {
    const response = await fetch(`/api/verify-payment?session_id=${sessionId}`);
    const data = await response.json();
    return data.paid === true;
  } catch {
    return false;
  }
}
