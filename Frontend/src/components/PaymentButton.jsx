import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import api, { getErrorMessage } from "../api/axiosInstance";
import loadRazorpay from "../utils/loadRazorpay";
import useAuthStore from "../store/authStore";
import { ticketTypesKey } from "../hooks/useTickets";

const LABELS = {
  creating: "Reserving your seats...",
  paying: "Waiting for payment...",
  verifying: "Confirming payment...",
};

function PaymentButton({ ticketType, quantity, eventTitle, label, onSuccess, onBusyChange }) {
  const [step, setStep] = useState("idle");
  const [error, setError] = useState("");
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();

  const goTo = (next, message = "") => {
    setStep(next);
    setError(message);
    onBusyChange(next !== "idle");
  };

  const finish = (result) => {
    queryClient.invalidateQueries({ queryKey: ["tickets"] });
    queryClient.invalidateQueries({ queryKey: ticketTypesKey(ticketType.event) });
    onSuccess(result);
  };

  const verify = async (response) => {
    goTo("verifying");
    try {
      const { data } = await api.post("/payments/verify", {
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature,
      });
      finish(data.data);
    } catch (failure) {
      // The webhook still confirms the payment when only our connection dropped.
      goTo("idle", failure.response
        ? getErrorMessage(failure)
        : "Your payment went through, but we lost the connection. Check My tickets in a minute before paying again.");
    }
  };

  const handleClick = async () => {
    goTo("creating");
    try {
      // Paid tickets need the checkout script, so it is loaded before seats are held.
      const Razorpay = ticketType.price > 0 ? await loadRazorpay() : null;
      const { data } = await api.post("/orders/create", { ticketTypeId: ticketType._id, quantity });
      const order = data.data;

      if (order.isPaid) return finish(order);

      goTo("paying");
      new Razorpay({
        key: order.keyId,
        order_id: order.razorpayOrderId,
        amount: order.amount,
        currency: order.currency,
        name: "Gatherly",
        description: eventTitle,
        prefill: { name: user.name, email: user.email },
        theme: { color: "#0b6b53" },
        handler: verify,
        modal: { ondismiss: () => goTo("idle", "Payment was not completed. You have not been charged.") },
      }).open();
    } catch (failure) {
      goTo("idle", failure.isAxiosError ? getErrorMessage(failure) : failure.message);
    }
  };

  return (
    <>
      <button className="btn btn-ticket w-full text-lg" onClick={handleClick} disabled={step !== "idle"}>
        {LABELS[step] ?? label}
      </button>
      {error && <p role="alert" className="mt-3 rounded-lg bg-danger-soft p-3 text-danger">{error}</p>}
    </>
  );
}

export default PaymentButton;
