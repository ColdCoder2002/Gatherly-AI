import { emailQueue } from "../config/bull.js";
import { processEmailJob } from "../workers/email.worker.js";

// These jobs contain secret links, so they are erased as soon as they finish.
const SENSITIVE_JOBS = ["welcome-email", "password-reset"]

// Never throws: a problem with emails must not break a booking or a signup.
export const queueEmail = async (name, data) => {
    if (emailQueue) {
        try {
            const options = SENSITIVE_JOBS.includes(name) ? { removeOnComplete: true, removeOnFail: true } : {}
            await emailQueue.add(name, data, options)
            return
        } catch (error) {
            console.error(`Queue unavailable, sending "${name}" directly: ${error.message}`)
        }
    }

    try {
        await processEmailJob(name, data)
    } catch (error) {
        console.error(`Email "${name}" failed: ${error.message}`)
    }
}
