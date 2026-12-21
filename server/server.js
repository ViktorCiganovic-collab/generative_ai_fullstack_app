import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { Models } from "openai/resources/models.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const knowledge = JSON.parse(
  fs.readFileSync(path.join(__dirname, "knowledge.json"), "utf-8")
);

const app = express();
app.use(cors());          // Allows React (localhost:5173) to talk to this server
app.use(express.json());  // Parses incoming JSON request bodies

function findBestMatch(question, document) {

const words = question.toLowerCase().split(/\W+/).filter(Boolean);
let best = null; 

for (let i = 0; i < document.length; i++) {

const answerForQuestion = (document[i].text || "").toLowerCase();

const score = words.filter((word) => answerForQuestion.includes(word)).length;

if (!best || score > best.score) {
  best = { answerForQuestion, score }
}

}

return best && best.score > 0 ? best.answerForQuestion : null;

};

app.post("/api/ask", async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  if (!messages) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  //Send latest 10 messages from chathistory to AI model 
  const latestMessages = messages.slice(-10);
  const lastUserMessage = latestMessages[latestMessages.length - 1]?.content || "";
  
  const bestMatch = findBestMatch(lastUserMessage, knowledge);

  const systemPrompt = bestMatch
  ? `Use the following internal document as the primary source for the answer. If it only partially covers the question, you may supplement it carefully.\n\nDocument: ${bestMatch}`
  : "You are a helpful assistant. Answer the user's question generally.";

  const MODELS = [
  "openrouter/free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3.5-super-vl:free",
];

  try {
   const response = await axios.post(
  "https://openrouter.ai/api/v1/chat/completions",
  {
    model: "z-ai/glm-5.3:free",
    messages: [
          { role: "system", content: systemPrompt },
          ...latestMessages,
        ],
  },
  {
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
  }
);
    

    const reply = response.data.choices[0].message.content;
    res.json({ reply });
  } catch (error) {
    const status = error.response?.status || 500;

    if (status === 429 || status === 503 || status === 502) {
      
      for (const model of MODELS) {
        try {
          const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
              model,
               messages: [
          { role: "system", content: systemPrompt },
          ...latestMessages,
        ],
            },
            { headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    }, }
          );

          const reply = response.data.choices[0].message.content;
          return res.json({ reply });
        } catch (fallbackError) {
          status = fallbackError.response?.status || status;
          console.error(`Fallback error (${model}):`, fallbackError.response?.data || fallbackError.message);
        }

      }
    }

    console.error("AI API error:", error.response?.data || error.message);
    res.status(status).json({ error: "Failed to get response from AI" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
