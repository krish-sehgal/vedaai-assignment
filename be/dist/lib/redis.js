const redisHost = process.env.REDIS_HOST || "localhost";
const redisPort = Number.parseInt(process.env.REDIS_PORT || "6379", 10);
const redisPassword = process.env.REDIS_PASSWORD;
export const redisConnection = {
    host: redisHost,
    port: redisPort,
    password: redisPassword,
    ...(redisHost !== "localhost" ? { tls: {} } : {}),
};
