import { WebSocketServer, WebSocket } from "ws";
const clients = new Map();
export const initWebSocket = (server) => {
    const wss = new WebSocketServer({ server });
    wss.on("connection", (ws, req) => {
        const assignmentId = new URL(req.url, `http://localhost`).searchParams.get("assignmentId");
        if (assignmentId) {
            clients.set(assignmentId, ws);
            console.log(`WS connected for assignment: ${assignmentId}`);
        }
        ws.on("close", () => {
            if (assignmentId)
                clients.delete(assignmentId);
        });
    });
};
export const notifyClient = (assignmentId, data) => {
    const client = clients.get(assignmentId);
    if (client && client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
    }
};
