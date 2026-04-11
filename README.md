 Developer README
================================================================
 
  Frontend : Pure HTML / CSS / JS
  Backend  : Node.js + Express
  AI Stack : Tavily Search + Claude API
 
----------------------------------------------------------------
 
 
1. OVERVIEW
================================================================
 
Logicra is an AI-powered web research platform. Type any
question, pick a mode, and get a synthesised answer backed by
live web sources. A built-in PDF reader lets you upload any
document and chat with it.
 
  NO BUILD STEP REQUIRED.
  The frontend is plain HTML/CSS/JS — just open index.html.
  Only the backend needs Node.js.
 
 
----------------------------------------------------------------
2. DIRECTORY STRUCTURE
----------------------------------------------------------------
 
  logicra/
  ├── backend/
  │   ├── fetch.js            ← Express server (main backend)
  │   ├── package.json
  │   └── .env.example        ← copy to .env and add your keys
  │
  └── frontend/
      ├── index.html          ← Main search page
      ├── pricing.html
      ├── coming-soon.html
      ├── style.css           ← Shared stylesheet (all pages)
      └── script.js           ← All frontend logic + API calls
 
 
----------------------------------------------------------------
3. QUICK START
----------------------------------------------------------------
 
STEP 1 — Add API keys
----------------------
  cd backend
  cp .env.example .env
  # Open .env and fill in:
  #   TAVILY_API_KEY=tvly-your_key_here
  #   ANTHROPIC_API_KEY=sk-ant-your_key_here
 
  Get keys:
    Anthropic  →  console.anthropic.com
    Tavily     →  tavily.com  (free tier available)
 
 
STEP 2 — Start the backend
---------------------------
  cd backend
  npm install
  node fetch.js
 
  Output: ✅ Logicra backend running at http://localhost:3000
 
 
STEP 3 — Open the frontend
---------------------------
  Option A:  double-click  frontend/index.html
 
  Option B:  serve with a static server
    cd frontend
    npx serve .
    → open http://localhost:5000
 
  TIP: The status dot in the hero badge turns GREEN when the
  frontend can reach the backend. If it stays red, make sure
  node fetch.js is running first.
 
 
----------------------------------------------------------------
4. HOW FRONTEND CONNECTS TO BACKEND
----------------------------------------------------------------
 
All API calls are made from script.js to http://localhost:3000
 
  METHOD   ENDPOINT      BODY                    PURPOSE
  -------  ----------    --------------------    -------------------------
  GET      /health       —                       Status dot health check
  POST     /search       { query, mode }         Web search + AI answer
  POST     /pdf          FormData( file )        Upload PDF → summary
  POST     /pdf/chat     FormData( file,         Follow-up PDF question
                           question )
 
 
DATA FLOW:
 
  Browser (script.js)
      │
      │  POST /search  { query, mode: "quick" | "deep" }
      ▼
  fetch.js  (port 3000)
      │
      ├──▶  Tavily API   →  top 5–10 web results
      └──▶  Claude API   →  synthesised answer with citations
      │
      └──▶  { answer, sources[], mode }  →  back to browser
 
 
----------------------------------------------------------------
5. SEARCH MODES
----------------------------------------------------------------
 
  MODE    DEPTH      SOURCES   TOKENS   BEST FOR
  ------  ---------  --------  -------  ----------------------
  quick   basic      5         ~900     Fast factual Q&A
  deep    advanced   10        ~1800    Research & analysis
 
 
----------------------------------------------------------------
6. PDF AI READER
----------------------------------------------------------------
 
Click  Docs → PDF AI Reader  in the navbar to open the modal.
 
  • Upload triggers  POST /pdf
      → Claude reads and summarises the document
 
  • Each follow-up message triggers  POST /pdf/chat
      → The PDF file is re-sent with every question
 
  • The File object is kept in memory in script.js
      → No server-side storage needed for basic use
 
  NOTE: Because the PDF is re-sent on every chat message,
  large files will be slower. In production you would store
  the document server-side or use a vector database.
 
 
----------------------------------------------------------------
7. ENVIRONMENT VARIABLES  ( backend/.env )
----------------------------------------------------------------
 
  VARIABLE             REQUIRED              DESCRIPTION
  -------------------  --------------------  ---------------------
  TAVILY_API_KEY       Yes — /search         tavily.com API key
  ANTHROPIC_API_KEY    Yes — /search & /pdf  Claude API key
  PORT                 No (default 3000)     Server listen port
 
 
----------------------------------------------------------------
8. FRONTEND FILES
----------------------------------------------------------------
 
  FILE                PURPOSE
  ----------------    ------------------------------------------
  index.html          Main page — hero, search, loading,
                      results, error states, PDF modal
 
  pricing.html        Pricing plans + comparison table + FAQ
                      Billing toggle in inline <script>
 
  coming-soon.html    Pro waitlist page
                      Email capture with inline JS validation
 
  style.css           All shared styles. Dark purple/blue theme.
                      Single source of truth for all pages.
 
  script.js           All logic: health check, search, results
                      rendering, PDF upload/chat, nav dropdown
 
 
----------------------------------------------------------------
9. BACKEND DEPENDENCIES
----------------------------------------------------------------
 
  PACKAGE               VERSION   USED FOR
  -------------------   -------   --------------------------------
  express               ^4.19     HTTP server and routing
  @anthropic-ai/sdk     ^0.27     Claude API (synthesis + PDF)
  axios                 ^1.7      HTTP requests to Tavily
  multer                ^1.4      PDF file upload (multipart)
  cors                  ^2.8      Allow frontend cross-origin
  dotenv                ^16.4     Load .env into process.env
 
 
----------------------------------------------------------------
10. COMMON ERRORS
----------------------------------------------------------------
 
  PROBLEM                       FIX
  ----------------------------  --------------------------------
  Status dot stays red          Run  node fetch.js  first
 
  "Cannot reach backend"        Check fetch.js is on port 3000
                                CORS allows all origins by default
 
  "Tavily request failed"       Check TAVILY_API_KEY in .env
                                Free key at tavily.com
 
  "PDF upload failed"           File must be .pdf, max 50 MB
 
  "Cannot find module dotenv"   Run  npm install  in backend/
 
 
----------------------------------------------------------------
11. NEXT STEPS  ( Phase 3+ )
----------------------------------------------------------------
 
  PHASE   FEATURE               WHAT TO BUILD
  ------  --------------------  --------------------------------
  3       Full page scraper     BeautifulSoup / Playwright
                                Extract full article text
 
  4       Agent loop            while not done: think→act→observe
                                Controller + JSON action parser
 
  5       Vector memory         FAISS embeddings
                                Store + retrieve research chunks
 
  6       Multi-agent system    Researcher + Critic + Summariser
                                Parallel sub-question agents
 
  7       Auth + persistence    User accounts, saved searches,
                                search history
