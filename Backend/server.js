import "dotenv/config";

//* Local Import
import app from "./app.js";
import connectDB from "./config/db.js";
import { startEmailWorker } from "./workers/email.worker.js";

const PORT = process.env.PORT || 8000;

try {
    await connectDB()
    startEmailWorker()
    app.listen(PORT, () => console.log(`Server is running on port:${PORT}`))
} catch (error) {
    console.error(`Startup failed: ${error.message}`)
    process.exit(1)
}
