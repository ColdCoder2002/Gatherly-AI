import Event from "../models/event.model.js";
import User from "../models/user.model.js";
import { isOwner } from "../middleware/event.middleware.js";

export const rooms = {
    event: (eventId) => `event:${eventId}`,
    checkin: (eventId) => `checkin:${eventId}`,
    user: (userId) => `user:${userId}`,
}

const isId = (value) => typeof value === "string" && /^[a-f\d]{24}$/i.test(value)

const registerEventHandlers = (socket) => {
    // Personal room: notifications reach every tab the user has open.
    if (socket.userId) socket.join(rooms.user(socket.userId))

    // Public room with live seat counts.
    socket.on("join-event-room", (eventId) => isId(eventId) && socket.join(rooms.event(eventId)))
    socket.on("leave-event-room", (eventId) => isId(eventId) && socket.leave(rooms.event(eventId)))

    // Attendance numbers are private, so ownership is checked before joining.
    socket.on("join-checkin-room", async (eventId) => {
        if (!socket.userId || !isId(eventId)) return
        try {
            const [event, user] = await Promise.all([Event.findById(eventId), User.findById(socket.userId)])
            if (event && isOwner(event, user)) socket.join(rooms.checkin(eventId))
        } catch (error) {
            console.error(`Could not join check-in room: ${error.message}`)
        }
    })
    socket.on("leave-checkin-room", (eventId) => isId(eventId) && socket.leave(rooms.checkin(eventId)))
}

export default registerEventHandlers
