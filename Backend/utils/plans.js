import Subscription from "../models/subscription.model.js";

export const PRO_PRICE = 999

export const PLANS = {
    free: { name: "Free", eventsPerMonth: 2, attendeesPerEvent: 100, hasAI: false },
    // null means unlimited
    pro: { name: "Pro", eventsPerMonth: null, attendeesPerEvent: null, hasAI: true },
}

// The paid period decides, not the status text: someone who cancels keeps what
// they already paid for.
export const isPro = async (user) => {
    if (user.role === "admin") return true
    return Boolean(await Subscription.exists({ user: user._id, currentPeriodEnd: { $gt: new Date() } }))
}

export const getPlan = async (user) => PLANS[(await isPro(user)) ? "pro" : "free"]
