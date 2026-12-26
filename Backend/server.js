import "dotenv/config";
import http from "http";

//* Local Import
import app from "./app.js";
import connectDB from "./config/db.js";
import { initSocket } from "./config/socket.js";
import { startEmailWorker } from "./workers/email.worker.js";
import { startReminderCrons } from "./crons/eventReminder.cron.js";
import { startStatusCrons } from "./crons/eventStatus.cron.js";

const PORT = process.env.PORT || 8000;

try {
    await connectDB()
    startEmailWorker()
    startReminderCrons()
    startStatusCrons()

    // Express and Socket.io share one HTTP server and therefore one port.
    const server = http.createServer(app)
    initSocket(server)
    server.listen(PORT, () => console.log(`Server is running on port:${PORT}`))
} catch (error) {
    console.error(`Startup failed: ${error.message}`)
    process.exit(1)
}
