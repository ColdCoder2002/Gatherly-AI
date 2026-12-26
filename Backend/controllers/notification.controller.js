import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/AsyncHandler.js";
import Notification from "../models/notification.model.js";

const getNotifications = asyncHandler(async (req, res) => {
    const user = req.user._id

    const [notifications, unreadCount] = await Promise.all([
        Notification.find({ user }).sort({ createdAt: -1 }).limit(30),
        Notification.countDocuments({ user, isRead: false }),
    ])

    res.status(200).json(new ApiResponse(200, { notifications, unreadCount }, "Notifications fetched"))
})

// The user is part of every query, so nobody can touch someone else's notification.
const markAsRead = asyncHandler(async (req, res) => {
    const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { isRead: true },
        { returnDocument: "after" }
    )
    if (!notification) throw new ApiError(404, "Notification not found")

    res.status(200).json(new ApiResponse(200, notification, "Marked as read"))
})

const markAllAsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true })
    res.status(200).json(new ApiResponse(200, {}, "All marked as read"))
})

const deleteNotification = asyncHandler(async (req, res) => {
    const deleted = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id })
    if (!deleted) throw new ApiError(404, "Notification not found")

    res.status(200).json(new ApiResponse(200, {}, "Notification deleted"))
})

export { getNotifications, markAsRead, markAllAsRead, deleteNotification }
