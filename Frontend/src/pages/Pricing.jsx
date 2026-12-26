import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import ErrorMessage from "../components/ErrorMessage";
import api from "../api/axiosInstance";
import useAuthStore from "../store/authStore";
import loadRazorpay from "../utils/loadRazorpay";
import { formatDate, formatMoney } from "../utils/format";

const FREE_FEATURES = ["2 events per month", "Up to 100 attendees per event", "QR check-in", "Sales analytics"];
const PRO_FEATURES = ["Unlimited events", "Unlimited attendees", "AI event descriptions", "AI summary after each event", "Everything in Free"];

function Features({ items }) {
  return (
    <ul className="my-6 flex-1 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2"><Check size={20} className="shrink-0 text-brand" aria-hidden="true" /> {item}</li>
      ))}
    </ul>
  );
}

function ProAction() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);

  const isOrganizer = user && user.role !== "attendee";
  const { data } = useQuery({
    queryKey: ["plan"],
    queryFn: () => api.get("/subscriptions/my-plan").then((response) => response.data.data),
    enabled: Boolean(isOrganizer),
  });

  if (!user) return <Link to="/register" className="btn btn-ticket">Create an organizer account</Link>;
  if (!isOrganizer) return <p className="text-muted">Pro is for organizer accounts.</p>;
  if (!data) return <p className="text-muted">Loading your plan...</p>;

  const stop = (failure = null) => {
    setError(failure);
    setIsBusy(false);
  };

  const verify = async (response) => {
    try {
      await api.post("/subscriptions/verify", {
        razorpaySubscriptionId: response.razorpay_subscription_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature,
      });
      await queryClient.invalidateQueries({ queryKey: ["plan"] });
      navigate("/subscription-success");
    } catch (failure) {
      stop(failure);
    }
  };

  const subscribe = async () => {
    setIsBusy(true);
    setError(null);
    try {
      const Razorpay = await loadRazorpay();
      const response = await api.post("/subscriptions/create");
      const { keyId, subscriptionId } = response.data.data;
      new Razorpay({
        key: keyId,
        subscription_id: subscriptionId,
        name: "Gatherly Pro",
        prefill: { name: user.name, email: user.email },
        theme: { color: "#0b6b53" },
        handler: verify,
        modal: { ondismiss: () => stop() },
      }).open();
    } catch (failure) {
      stop(failure);
    }
  };

  const cancel = async () => {
    if (!window.confirm("Cancel Pro? You keep it until the end of the period you paid for.")) return;
    setIsBusy(true);
    try {
      await api.post("/subscriptions/cancel");
      await queryClient.invalidateQueries({ queryKey: ["plan"] });
      stop();
    } catch (failure) {
      stop(failure);
    }
  };

  const { isPro, subscription, canSubscribe } = data;
  const endDate = subscription?.currentPeriodEnd && formatDate(subscription.currentPeriodEnd);

  return (
    <div className="space-y-3">
      {isPro && (
        <p className="font-semibold">
          {subscription ? `You have Pro. ${subscription.cancelAtPeriodEnd ? "It ends" : "It renews"} on ${endDate}.` : "Your account includes Pro."}
        </p>
      )}
      {(!isPro || subscription?.cancelAtPeriodEnd) && canSubscribe && (
        <button className="btn btn-ticket w-full" onClick={subscribe} disabled={isBusy}>{isBusy ? "One moment..." : isPro ? "Subscribe again" : "Upgrade to Pro"}</button>
      )}
      {!isPro && !canSubscribe && <p className="text-muted">Online upgrades are not open yet.</p>}
      {isPro && subscription && !subscription.cancelAtPeriodEnd && (
        <button className="btn btn-quiet w-full" onClick={cancel} disabled={isBusy}>Cancel subscription</button>
      )}
      <ErrorMessage error={error} />
    </div>
  );
}

function Pricing() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl sm:text-4xl">Pricing for organizers</h1>
      <p className="mt-2 mb-8 text-lg text-muted">Start free. Upgrade when your events outgrow it. Attendees never pay a fee.</p>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="card flex flex-col p-6">
          <h2 className="text-xl">Free</h2>
          <p className="mt-1 font-display text-4xl font-extrabold">{formatMoney(0)}</p>
          <Features items={FREE_FEATURES} />
        </section>
        <section className="card flex flex-col border-2 border-brand p-6">
          <h2 className="text-xl">Pro</h2>
          <p className="mt-1 font-display text-4xl font-extrabold">{formatMoney(999)} <span className="font-sans text-base font-normal text-muted">per month</span></p>
          <Features items={PRO_FEATURES} />
          <ProAction />
        </section>
      </div>
    </div>
  );
}

export default Pricing;
