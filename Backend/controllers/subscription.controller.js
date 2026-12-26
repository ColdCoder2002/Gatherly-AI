import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import notify from "../utils/notify.js";
import { getRazorpay, isRazorpayEnabled, isValidSignature } from "../config/razorpay.js";
import { getPlan, isPro, PRO_PRICE } from "../utils/plans.js";
import Subscription from "../models/subscription.model.js";

const fromUnix = (seconds) => (seconds ? new Date(seconds * 1000) : undefined)

const createSubscription = asyncHandler(async (req, res) => {
    const planId = process.env.RAZORPAY_PLAN_ID
    if (!planId) throw new ApiError(503, "Subscriptions are not available right now")
    const razorpay = getRazorpay()

    const existing = await Subscription.findOne({ user: req.user._id })
    if (existing && !existing.cancelAtPeriodEnd && (await isPro(req.user))) {
        throw new ApiError(400, "You already have the Pro plan")
    }

    let remote
    try {
        // Razorpay charges the card every month by itself, for up to 5 years.
        remote = await razorpay.subscriptions.create({
            plan_id: planId,
            total_count: 60,
            customer_notify: 1,
            notes: { userId: String(req.user._id) },
        })
    } catch (error) {
        console.error("Subscription failed:", error.error?.description || error.message)
        throw new ApiError(502, "Could not start the subscription. Please try again")
    }

    // currentPeriodEnd is left alone, so a returning customer keeps the paid days.
    await Subscription.findOneAndUpdate(
        { user: req.user._id },
        { razorpaySubscriptionId: remote.id, status: "created", cancelAtPeriodEnd: false },
        { upsert: true }
    )

    res.status(201).json(new ApiResponse(201, {
        subscriptionId: remote.id,
        keyId: process.env.RAZORPAY_KEY_ID,
    }, "Subscription created"))
})

// Copies Razorpay's view of a subscription into our database.
const syncSubscription = async (remote) => {
    const statuses = {
        active: "active",
        authenticated: "created",
        pending: "past_due",
        halted: "expired",
        cancelled: "cancelled",
        completed: "expired",
        expired: "expired",
    }
    const update = { status: statuses[remote.status] ?? "created" }
    // Only a charged period unlocks Pro. "authenticated" means the card was saved
    // but nothing was paid yet.
    if (remote.status === "active" && remote.current_end) update.currentPeriodEnd = fromUnix(remote.current_end)

    return Subscription.findOneAndUpdate({ razorpaySubscriptionId: remote.id }, update)
}

// Called by the browser after checkout, so Pro is active without waiting for the webhook.
const verifySubscription = asyncHandler(async (req, res) => {
    const { razorpaySubscriptionId, razorpayPaymentId, razorpaySignature } = req.body

    // For subscriptions Razorpay signs "payment|subscription", the reverse of orders.
    const isGenuine = isValidSignature(
        `${razorpayPaymentId}|${razorpaySubscriptionId}`,
        razorpaySignature,
        process.env.RAZORPAY_KEY_SECRET
    )
    if (!isGenuine) throw new ApiError(400, "Payment verification failed")

    if (!(await Subscription.exists({ razorpaySubscriptionId, user: req.user._id }))) {
        throw new ApiError(404, "Subscription not found")
    }
    await syncSubscription(await getRazorpay().subscriptions.fetch(razorpaySubscriptionId))

    res.status(200).json(new ApiResponse(200, { isPro: await isPro(req.user) }, "Subscription verified"))
})

// Razorpay reports every renewal, failed charge and cancellation here.
const subscriptionWebhook = asyncHandler(async (req, res) => {
    const isGenuine = isValidSignature(
        req.rawBody ?? "",
        req.headers["x-razorpay-signature"],
        process.env.RAZORPAY_WEBHOOK_SECRET
    )
    if (!isGenuine) throw new ApiError(400, "Invalid webhook signature")

    const remote = req.body.payload?.subscription?.entity
    if (remote && req.body.event.startsWith("subscription.")) {
        const previous = await syncSubscription(remote)

        if (previous && req.body.event === "subscription.activated") {
            await notify(previous.user, {
                title: "Welcome to Pro",
                message: "Unlimited events and AI features are now unlocked",
                type: "payment",
                link: "/pricing",
            })
        }
        if (previous && req.body.event === "subscription.halted") {
            await notify(previous.user, {
                title: "Pro payment failed",
                message: "We could not renew your plan. Subscribe again to keep Pro",
                type: "payment",
                link: "/pricing",
            })
        }
    }

    res.status(200).json(new ApiResponse(200, {}, "Webhook processed"))
})

const getMyPlan = asyncHandler(async (req, res) => {
    const [plan, hasPro, subscription] = await Promise.all([
        getPlan(req.user),
        isPro(req.user),
        Subscription.findOne({ user: req.user._id }).select("status currentPeriodEnd cancelAtPeriodEnd"),
    ])

    res.status(200).json(new ApiResponse(200, {
        plan,
        isPro: hasPro,
        subscription,
        price: PRO_PRICE,
        canSubscribe: isRazorpayEnabled && Boolean(process.env.RAZORPAY_PLAN_ID),
    }, "Plan fetched"))
})

const cancelSubscription = asyncHandler(async (req, res) => {
    const subscription = await Subscription.findOne({ user: req.user._id, status: { $in: ["active", "past_due"] } })
    if (!subscription || subscription.cancelAtPeriodEnd) throw new ApiError(400, "You have no active subscription")

    try {
        // true = stop at the end of the paid period instead of immediately
        await getRazorpay().subscriptions.cancel(subscription.razorpaySubscriptionId, true)
    } catch (error) {
        console.error("Cancel failed:", error.error?.description || error.message)
        throw new ApiError(502, "Could not cancel right now. Please try again")
    }
    subscription.cancelAtPeriodEnd = true
    await subscription.save()

    res.status(200).json(new ApiResponse(200, { currentPeriodEnd: subscription.currentPeriodEnd }, "Subscription cancelled"))
})

export { createSubscription, verifySubscription, subscriptionWebhook, getMyPlan, cancelSubscription }
