import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import http from "http";
import connectDb from "./config/db.js";
import assignmentRoutes from "./routes/assignment.js";
import { initWebSocket } from "./ws/socket.js";
import { startWorker } from "./workers/generationWorker.js";


const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/assignments", assignmentRoutes);

const server = http.createServer(app);
initWebSocket(server);
startWorker();

server.listen(8000, () => {
    connectDb().then(() => {
        console.log("Server started at port 8000");
    });
});