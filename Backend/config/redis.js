import Redis from "ioredis";

// Redis is optional. Without it, emails are sent directly instead of being queued.
export const isRedisEnabled = Boolean(process.env.REDIS_URL);

// Bull needs three connections. The two blocking ones must wait for Redis forever,
// while the one that adds jobs should give up quickly so requests never hang.
export const createRedisClient = (type) => {
    const client = new Redis(process.env.REDIS_URL, {
        maxRetriesPerRequest: type === "client" ? 2 : null,
        enableReadyCheck: false,
    })
    client.on("error", (error) => console.error(`Redis error: ${error.message}`))
    return client
}
