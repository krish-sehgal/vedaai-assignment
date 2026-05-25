import { Worker } from "bullmq";
import { Assignment } from "../models/Assignment.js";
import { notifyClient } from "../ws/socket.js";

export const startWorker = () => {
    const worker = new Worker(
        "assignment-generation",
        async (job) => {
            const { assignmentId, questionTypes, instructions } = job.data;

            await Assignment.findByIdAndUpdate(assignmentId, { status: "processing" });

            const prompt = `
You are an expert teacher. Generate a structured question paper based on the following:
Question Types: ${JSON.stringify(questionTypes)}
Additional Instructions: ${instructions || "None"}

Respond ONLY with a valid JSON object in this exact format (no markdown, no code fences, raw JSON only):
{
  "school": "Delhi Public School",
  "subject": "General",
  "className": "Class 10",
  "time": "3 hours",
  "maxMarks": ${questionTypes.reduce((s: number, q: { count: number; marks: number }) => s + q.count * q.marks, 0)},
  "sections": [
    {
      "title": "Section A",
      "instruction": "Attempt all questions",
      "questions": [
        {
          "question": "Question text here",
          "difficulty": "Easy",
          "marks": 1
        }
      ]
    }
  ]
}
Generate exactly the number of questions specified. Difficulty must be Easy, Moderate, or Hard.
Do not include any text outside the JSON object. Do not wrap in markdown code blocks.
      `;

            try {
                const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                    },
                    body: JSON.stringify({
                        model: "llama-3.1-8b-instant",
                        messages: [{ role: "user", content: prompt }],
                        temperature: 0.7,
                        response_format: { type: "json_object" },
                    }),
                });

                const data = await response.json() as { choices: Array<{ message: { content: string } }> };
                let raw = data.choices[0].message.content;

                // Strip markdown code fences if LLM wraps the JSON (e.g. ```json ... ```)
                raw = raw.trim();
                if (raw.startsWith("```")) {
                    raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
                }

                const paper = JSON.parse(raw);

                await Assignment.findByIdAndUpdate(assignmentId, {
                    status: "done",
                    generatedPaper: paper,
                });

                // Notify frontend via WebSocket
                notifyClient(assignmentId, { status: "done", paper });

                return { assignmentId, paper };
            } catch (err) {
                // Mark as failed so the frontend stops polling
                await Assignment.findByIdAndUpdate(assignmentId, { status: "failed" });
                notifyClient(assignmentId, { status: "failed" });
                throw err; // Re-throw so BullMQ records the failure
            }
        },
        {
            connection: {
                host: process.env.REDIS_HOST,
                port: parseInt(process.env.REDIS_PORT || "6379"),
            },
        }
    );

    worker.on("completed", (job) => console.log(`Job ${job.id} completed`));
    worker.on("failed", (job, err) => console.error(`Job ${job?.id} failed:`, err));

    console.log("Worker started");
};