import { Queue } from "bullmq";
export const assignmentQueue = new Queue("assignment-generation", {
    connection: {
        host: process.env.REDIS_HOST || "localhost",
        port: parseInt(process.env.REDIS_PORT || "6379"),
    },
});
