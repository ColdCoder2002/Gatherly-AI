import Queue from "bull";
import { createBullBoard } from "@bull-board/api";
import { BullAdapter } from "@bull-board/api/bullAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { createRedisClient, isRedisEnabled } from "./redis.js";

export const QUEUE_BOARD_PATH = "/admin/queues"

export const emailQueue = isRedisEnabled
    ? new Queue("email", {
        createClient: createRedisClient,
        defaultJobOptions: {
            attempts: 4,
            // Wait 10s, 20s, 40s: a mail server that is down needs time to recover.
            backoff: { type: "exponential", delay: 10000 },
            removeOnComplete: 200,
            removeOnFail: 500,
        },
    })
    : null

// Visual dashboard to inspect and retry jobs.
export const createQueueBoard = () => {
    const serverAdapter = new ExpressAdapter()
    serverAdapter.setBasePath(QUEUE_BOARD_PATH)
    createBullBoard({ queues: [new BullAdapter(emailQueue)], serverAdapter })
    return serverAdapter.getRouter()
}
