import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
app.use(cors());          // Allows React (localhost:5173) to talk to this server
app.use(express.json());  // Parses incoming JSON request bodies

app.post("/api/ask", async (req, res) => {
  const { messages } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  if (!messages) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  //Send latest 6 messages from chathistory to AI model 
  const latestMessages = messages.slice(-6);

  try {
   const response = await axios.post(
  "https://openrouter.ai/api/v1/chat/completions",
  {
    model: "prime-intellect/intellect-4:free",
    messages: latestMessages,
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
    console.error("AI API error:", error.response?.data || error.message);
    res.status(status).json({ error: "Failed to get response from AI" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
