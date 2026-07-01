"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check, CreditCard, Shield, X } from "lucide-react";

// =====================================================
// Mock Payment Modal - Simulated Stripe Checkout
// =====================================================

type PaymentPhase =
  | "idle"
  | "card-input"
  | "connecting"
  | "processing"
  | "confirming"
  | "success"
  | "error";

interface MockPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (sessionId: string) => void;
  amount: number;
  flightNumber: string;
  seatNumber: string;
  passengerName: string;
}

export default function MockPaymentModal({
  isOpen,
  onClose,
  onSuccess,
  amount,
  flightNumber,
  seatNumber,
  passengerName,
}: MockPaymentModalProps) {
  const [phase, setPhase] = useState<PaymentPhase>("idle");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvc, setCvc] = useState("123");

  useEffect(() => {
    if (isOpen) {
      setPhase("card-input");
    } else {
      setPhase("idle");
    }
  }, [isOpen]);

  const handlePay = async () => {
    // Simulate payment processing
    setPhase("connecting");
    await sleep(1200);
    setPhase("processing");
    await sleep(1800);
    setPhase("confirming");
    await sleep(1000);

    // 95% success rate
    if (Math.random() > 0.05) {
      setPhase("success");
      await sleep(1500);
      const sessionId = `mock_cs_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      onSuccess(sessionId);
    } else {
      setPhase("error");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={phase === "card-input" || phase === "error" ? onClose : undefined}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            {/* Header Gradient */}
            <div className="h-2 bg-gradient-to-r from-violet-500 via-blue-500 to-indigo-500" />

            {/* Close Button */}
            {(phase === "card-input" || phase === "error") && (
              <button
                onClick={onClose}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors z-10"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            )}

            <div className="p-8">
              {/* Card Input Phase */}
              {phase === "card-input" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {/* Payment Gateway Branding */}
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Secure Checkout</h3>
                      <p className="text-xs text-slate-500">Powered by SkyWay Pay</p>
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="bg-slate-50 rounded-xl p-4 mb-6 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Flight</span>
                      <span className="font-semibold text-slate-900">{flightNumber}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Seat</span>
                      <span className="font-semibold text-slate-900">{seatNumber}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Passenger</span>
                      <span className="font-semibold text-slate-900">{passengerName}</span>
                    </div>
                    <div className="h-px bg-slate-200 my-1" />
                    <div className="flex justify-between">
                      <span className="font-semibold text-slate-700">Total</span>
                      <span className="text-xl font-black text-slate-900">${amount.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Card Fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1.5">Card Number</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="4242 4242 4242 4242"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Expiry</label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                          placeholder="MM/YY"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">CVC</label>
                        <input
                          type="text"
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                          placeholder="123"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Pay Button */}
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={handlePay}
                    className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-shadow"
                  >
                    Pay ${amount.toFixed(2)}
                  </motion.button>

                  {/* Security Badge */}
                  <div className="flex items-center justify-center gap-2 mt-4 text-xs text-slate-400">
                    <Shield className="w-3.5 h-3.5" />
                    <span>256-bit SSL encrypted • PCI DSS compliant</span>
                  </div>
                </motion.div>
              )}

              {/* Processing Phases */}
              {(phase === "connecting" || phase === "processing" || phase === "confirming") && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-12 flex flex-col items-center gap-6"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Loader2 className="w-12 h-12 text-blue-500" />
                  </motion.div>
                  <div className="text-center">
                    <motion.p
                      key={phase}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-lg font-bold text-slate-900"
                    >
                      {phase === "connecting" && "Connecting to payment gateway..."}
                      {phase === "processing" && "Processing your payment..."}
                      {phase === "confirming" && "Confirming transaction..."}
                    </motion.p>
                    <p className="text-sm text-slate-500 mt-2">Please don&apos;t close this window</p>
                  </div>

                  {/* Progress Dots */}
                  <div className="flex items-center gap-2">
                    {["connecting", "processing", "confirming"].map((step, i) => {
                      const stepOrder = ["connecting", "processing", "confirming"];
                      const currentIdx = stepOrder.indexOf(phase);
                      return (
                        <motion.div
                          key={step}
                          animate={{
                            scale: i === currentIdx ? [1, 1.3, 1] : 1,
                            backgroundColor: i <= currentIdx ? "#3b82f6" : "#e2e8f0",
                          }}
                          transition={i === currentIdx ? { duration: 0.6, repeat: Infinity } : {}}
                          className="w-2.5 h-2.5 rounded-full"
                        />
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Success Phase */}
              {phase === "success" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-12 flex flex-col items-center gap-6"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 12, stiffness: 200 }}
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-xl shadow-emerald-500/30"
                  >
                    <motion.div
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                    >
                      <Check className="w-10 h-10 text-white" strokeWidth={3} />
                    </motion.div>
                  </motion.div>
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-slate-900">Payment Successful!</h3>
                    <p className="text-sm text-slate-500 mt-2">Generating your boarding pass...</p>
                  </div>
                  {/* Confetti-like particles */}
                  {Array.from({ length: 12 }).map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{
                        opacity: 1,
                        x: 0,
                        y: 0,
                        scale: 1,
                      }}
                      animate={{
                        opacity: 0,
                        x: (Math.random() - 0.5) * 200,
                        y: (Math.random() - 0.5) * 200,
                        scale: 0,
                        rotate: Math.random() * 360,
                      }}
                      transition={{ duration: 1, delay: i * 0.05 }}
                      className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][i % 5],
                      }}
                    />
                  ))}
                </motion.div>
              )}

              {/* Error Phase */}
              {phase === "error" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-12 flex flex-col items-center gap-6"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", damping: 12 }}
                    className="w-20 h-20 rounded-full bg-gradient-to-br from-red-400 to-rose-500 flex items-center justify-center shadow-xl shadow-red-500/30"
                  >
                    <X className="w-10 h-10 text-white" strokeWidth={3} />
                  </motion.div>
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-slate-900">Payment Declined</h3>
                    <p className="text-sm text-slate-500 mt-2">Please try again or use a different card</p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setPhase("card-input")}
                    className="px-8 py-3 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition-colors"
                  >
                    Try Again
                  </motion.button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
