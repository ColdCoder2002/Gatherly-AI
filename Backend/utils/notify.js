import Notification from "../models/notification.model.js";
import { emitToRoom } from "../config/socket.js";
import { rooms } from "../socket/events.socket.js";

// Saves a notification for each user and pushes it to their open tabs. Never throws,
// because a missing notification must not break the action that caused it.
const notify = async (userIds, content) => {
    try {
        const notifications = await Notification.insertMany(
            [userIds].flat().map((user) => ({ user, ...content }))
        )
        notifications.forEach((item) => emitToRoom(rooms.user(item.user), "notification", item))
    } catch (error) {
        console.error(`Notification failed: ${error.message}`)
    }
}

export default notify
