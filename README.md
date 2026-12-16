# gemini-clone

A full-stack conversational AI web application built with **React**, **Vite**, **Tailwind CSS**, **Node.js**, and **Express**, powered by the official **`@google/genai`** SDK. All model calls are routed through the Express backend so the Gemini API key stays on the server and is never exposed in the client bundle.

## Architecture & Request Flow

```text
React Frontend (Gemini-clone/)
  │  POST http://localhost:5000/api/ask
  │  Body: { "question": "...", "previousqid": "..." | null }
  ▼
Express API Server (backend/src/app.js)
  │  Reads GEMINI_API_KEY via dotenv
  │  Calls AI.interactions.create({ model: "gemini-4-hydrogen", input, previous_interaction_id })
  ▼
Google Gemini API (@google/genai)
  │  Returns { output_text, id }
  ▼
Express API Server ──► React Frontend
  JSON: { "answer": "...", "interactionId": "..." }
```

## Key Technical Features

- **Server-Side SDK Integration:** Uses `@google/genai` inside an Express route handler (`POST /api/ask`) to keep `GEMINI_API_KEY` out of browser code and network payloads.
- **Stateful Multi-Turn Memory:** Tracks the active interaction token (`id` on the client, sent as `previousqid` and forwarded as `previous_interaction_id`) so follow-up prompts retain conversation context without resending the full transcript on each turn.
- **Incremental Typewriter & Markdown Rendering:** Renders AI responses in `src/components/answers.jsx` using an interval-based slice progression (`ans.slice(0, index)` with `index += 5`) paired with `react-markdown`, avoiding dropped characters under React StrictMode and cleaning up intervals on unmount.
- **Client-Side Persistence (`localStorage`):** Initializes `qalist` lazily from `localStorage` inside a `try/catch` guard and synchronizes updates via `useEffect`, supporting per-item removal (`filter`) and full session reset (`New chat` clearing both state and `localStorage`).
- **Input & Request Guards:** Prevents empty/whitespace submissions and duplicate in-flight requests via `loading` state, clears the input immediately on send, supports `Enter`-key submission, and returns explicit HTTP status codes (`400` for missing input, `500` for server/upstream failures).
- **Gemini-Inspired Dark UI:** Built with Tailwind CSS (`@tailwindcss/vite`), featuring a fixed sidebar with truncated history items and per-item delete buttons, a centered ambient-glow landing view when empty, and a docked bottom prompt bar once a conversation begins.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS (`@tailwindcss/vite`), `react-markdown` |
| Backend | Node.js, Express, `cors`, `dotenv`, `@google/genai` |
| Client Storage | Browser `localStorage` |

## Project Structure

```text
Gemini-clone/
├── Gemini-clone/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── answers.jsx       # Typewriter slice + ReactMarkdown renderer
│   │   ├── constents/
│   │   │   └── constents.js      # localStorage key constant
│   │   ├── App.jsx               # Chat state, persistence, API calls, Tailwind UI
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── backend/                      # Express + @google/genai backend
    ├── src/
    │   └── app.js                # CORS, JSON parser, POST /api/ask endpoint
    ├── .env                      # Local secrets (excluded from Git)
    └── package.json
```

## API Contract

### `POST /api/ask`

#### Request Body

```json
{
  "question": "Explain closures in JavaScript",
  "previousqid": null
}
```

- `question` (`string`, required): Non-empty prompt text.
- `previousqid` (`string | null`, optional): Previous `interactionId` to continue an existing conversation thread.

#### Success Response (`200 OK`)

```json
{
  "answer": "A closure is a function that retains access to its lexical scope...",
  "interactionId": "v1_..."
}
```

#### Error Responses

- `400 Bad Request`: `{ "error": "question required" }` when `question` is missing or whitespace-only.
- `500 Internal Server Error`: `{ "error": "<message>" }` when the upstream Gemini request or server handler fails.

## Local Development Setup

### Prerequisites

- Node.js (v18+ recommended) and `npm`
- A Gemini API key from Google AI Studio

### 1. Configure and Run the Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
GEMINI_API_KEY="your_gemini_api_key_here"
PORT=5000
```

Start the Express server from `backend/src` (matching `dotenv.config({ path: "../.env" })` in `src/app.js`):

```bash
cd src
node app.js
```

### 2. Run the Frontend

Open a second terminal at the repository root:

```bash
cd Gemini-clone
npm install
npm run dev
```

The Vite dev server runs at `http://localhost:5173` (configured as the allowed CORS origin in `backend/src/app.js`) and sends chat requests to `http://localhost:5000/api/ask`.

## Deployment Notes

- **Backend (Render):** Set Root Directory to `backend`, Build Command to `npm install`, Start Command to `node src/app.js`, and configure `GEMINI_API_KEY` and `PORT` in environment variables. Update the CORS `origin` to match the deployed frontend URL.
- **Frontend (Vercel):** Set Root Directory to `Gemini-clone`, and replace the local `http://localhost:5000/api/ask` endpoint URL in `src/App.jsx` with the deployed backend URL (or a Vite environment variable).

## Security & Current Limitations

- Keep `.env` files and `node_modules/` listed in `.gitignore` so API keys are never committed.
- Conversation transcripts are stored locally per browser origin (`localStorage`) rather than in a remote database.
- Deleting a single history entry removes it from the UI list and `localStorage`, while the active server-side `previous_interaction_id` continues until `New chat` resets `id` to `null`.
