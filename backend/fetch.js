// Bypass SSL certificate issues (proxy/antivirus intercepting HTTPS)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

require('dotenv').config();
const express = require("express");
const axios = require("axios");
const cors = require("cors");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");

const app = express();
app.use(cors());

// Serve the frontend static files
app.use(express.static(path.join(__dirname, "../frontend")));

app.use(express.json());

// 🔑 API Keys
const TAVILY_API_KEY = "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";
const GEMINI_API_KEY = "AIzaSyCbRp8E5vkwqPGQO0rPgG8nJnxMaSPxs-s";
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

app.post("/search", async (req, res) => {
  const query = req.body.query;
  const mode = req.body.mode || 'quick';

  console.log(`Query received: ${query} (Mode: ${mode})`);

  try {
    if (mode === 'deep') {
      // Deep Research Mode — powered by Gemini only
      console.log('🧠 Deep Research: Generating academic paper via Gemini...');

      const prompt = `You are an expert academic researcher. Generate a meticulous deep research paper on the topic: "${query}".
The paper MUST strictly follow this exact 10-point academic format using Markdown:
1. Title Page (Include Mock Data: Title, Author, Institution, Course, Instructor, Date)
2. Abstract (A brief summary 150-250 words including purpose, methods, results, and conclusion)
3. Introduction (Introduces the topic, provides background information, states thesis statement)
4. Literature Review (Reviews previous research, identifies gaps)
5. Methodology (Research design, data collection methods, tools/materials)
6. Results / Findings (Presents data and findings)
7. Discussion (Interprets the results, connects to thesis)
8. Conclusion (Summarizes key points, restates thesis, suggests future research)
9. References / Bibliography (Several references in APA style)
10. Appendices (Optional extra material/surveys)

Your entire response should only be the finalized markdown text for the paper. Do NOT include conversational filler before or after the paper.`;

      // Retry logic for Gemini rate limits
      let response = null;
      const maxRetries = 3;
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          response = await ai.models.generateContent({
            model: 'gemini-2.0-flash',
            contents: prompt,
          });
          break;
        } catch (err) {
          if (err.status === 429 && attempt < maxRetries) {
            const waitSec = Math.min(attempt * 20, 60);
            console.log(`⏳ Rate limited. Waiting ${waitSec}s before retry ${attempt + 1}/${maxRetries}...`);
            await new Promise(r => setTimeout(r, waitSec * 1000));
          } else {
            throw err;
          }
        }
      }

      res.json({
        answer: response.text,
        results: [{ title: "Deep Research Mode (Generated via Gemini 2.0 Flash)", url: "#" }]
      });

    } else {
      // Quick Search Mode — powered by Tavily
      console.log('⚡ Quick Search: Fetching from Tavily...');

      const response = await axios.post(
        "https://api.tavily.com/search",
        {
          api_key: TAVILY_API_KEY,
          query: query,
          search_depth: "advanced",
          include_answer: true
        }
      );

      res.json(response.data);
    }

  } catch (error) {
    console.error("Server Error:", error?.response?.data || error.message);
    res.status(500).json({ error: error.message || "Request failed" });
  }
});

app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});