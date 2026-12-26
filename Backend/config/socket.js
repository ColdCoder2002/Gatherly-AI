import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import registerEventHandlers from "../socket/events.socket.js";

let io = null

// Anonymous visitors may connect too, because live seat counts are public.
// A token only adds access to private rooms.
const authenticate = (socket, next) => {
    const { token } = socket.handshake.auth
    if (token) {
        try {
            socket.userId = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, { audience: "socket" })._id
        } catch {
            return next(new Error("Invalid token"))
        }
    }
    next()
}

export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: { origin: process.env.FRONTEND_URL, credentials: true },
    })
    io.use(authenticate)
    io.on("connection", registerEventHandlers)
    return io
}

// Does nothing when sockets are not running (e.g. on a serverless host), so the
// rest of the code never has to check.
export const emitToRoom = (room, event, data) => io?.to(room).emit(event, data)
