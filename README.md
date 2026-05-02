# AI Book Generator System

A full-stack AI-powered book generation system. Enter any topic and get a complete, structured book written by AI — chapter by chapter.

---

## Architecture

```
User → React Frontend (port 3000)
              ↓
       FastAPI Backend (port 8000)
              ↓
    Groq API (LLaMA 3 70B) / OpenAI fallback
              ↓
       File Storage (output/)

Admin → Angular Dashboard (port 4200)
              ↓
       FastAPI Backend (port 8000)
```

---

## Prerequisites

- **Python** 3.10+
- **Node.js** 18+
- **npm** 9+
- A **Groq API key** — free at https://console.groq.com

---

## 1. Backend Setup (FastAPI)

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
# venv\Scripts\activate         # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
```

**.env file:**
```
GROQ_API_KEY=gsk_your_key_here
OPENAI_API_KEY=sk_your_key_here   # optional fallback
```

**Start the backend:**
```bash
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

---

## 2. React Frontend Setup

```bash
cd frontend-react

# Install dependencies
npm install

# Install Tailwind (if not already in node_modules)
npm install -D tailwindcss postcss autoprefixer

# Start the dev server
npm start
```

Opens at: http://localhost:3000

---

## 3. Angular Admin Dashboard Setup

```bash
cd frontend-angular

# Install dependencies
npm install

# Start Angular dev server
npx ng serve --port 4200
```

Opens at: http://localhost:4200

---

## Running Everything Together

Open **3 terminal windows**:

**Terminal 1 — Backend:**
```bash
cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8000
```

**Terminal 2 — React:**
```bash
cd frontend-react && npm start
```

**Terminal 3 — Angular:**
```bash
cd frontend-angular && npx ng serve --port 4200
```

---

## How to Use

1. Open http://localhost:3000
2. Enter a topic (e.g. "The Philosophy of Stoicism")
3. Set number of chapters (1–15) and words per chapter (200–2000)
4. Click **Generate Book**
5. Watch real-time progress as each chapter is written
6. Browse chapters in the viewer, then download as `.txt`

Admin dashboard at http://localhost:4200 shows all generated books, stats, and logs.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate-book` | Start book generation (async) |
| GET | `/api/jobs/{job_id}` | Poll generation progress |
| GET | `/api/books` | List all books |
| GET | `/api/books/{id}` | Get full book content |
| GET | `/api/books/{id}/download` | Download as .txt |
| DELETE | `/api/books/{id}` | Delete a book |
| GET | `/api/stats` | API usage statistics |

---

## Project Structure

```
ai-book-generator/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── routes/
│   │   └── books.py             # All API routes
│   ├── services/
│   │   ├── book_service.py      # Orchestration pipeline
│   │   ├── research.py          # Topic research module
│   │   ├── chapter_generator.py # Chapter writing module
│   │   └── compiler.py          # Preface/conclusion module
│   └── utils/
│       ├── ai_client.py         # Groq + OpenAI client
│       └── storage.py           # File persistence
│
├── frontend-react/
│   ├── package.json
│   ├── tailwind.config.js
│   ├── public/index.html
│   └── src/
│       ├── App.jsx              # Root component
│       ├── index.js
│       ├── index.css
│       ├── components/
│       │   ├── BookForm.jsx     # Input form
│       │   ├── ProgressIndicator.jsx
│       │   └── BookViewer.jsx   # Chapter reader + download
│       ├── hooks/
│       │   └── useBookGenerator.js  # Generation + polling logic
│       └── utils/
│           └── api.js           # Axios API calls
│
├── frontend-angular/
│   ├── package.json
│   ├── angular.json
│   ├── tailwind.config.js
│   └── src/
│       ├── main.ts
│       ├── index.html
│       ├── styles.css
│       └── app/
│           ├── app.component.ts     # Shell with sidebar nav
│           ├── app.routes.ts
│           ├── services/
│           │   └── api.service.ts   # HTTP service
│           └── components/
│               ├── dashboard.component.ts   # Stats overview
│               ├── books.component.ts       # Books list/table
│               └── book-detail.component.ts # Full book reader
│
└── output/                      # Generated books stored here
    ├── index.json               # Book index
    └── Book_Title_abc12345/
        ├── chapter_01.md
        ├── chapter_02.md
        ├── book.txt
        └── book.json
```

---

## Troubleshooting

**"No valid API key found"**
→ Make sure `.env` is in the `backend/` folder with a valid `GROQ_API_KEY`.

**CORS errors in browser**
→ Ensure the backend is running on port 8000. The CORS config allows `localhost:3000` and `localhost:4200`.

**Angular `ng` command not found**
→ Use `npx ng serve` instead of `ng serve`.

**Rate limit errors (429)**
→ The AI client automatically retries with exponential backoff. If it keeps failing, wait a minute and try again.

**Books not saving**
→ Check that the `backend/output/` directory is writable. It's created automatically on first run.

---

## Extending the Project

- **Add PDF export**: Install `reportlab` in Python and add a `/books/{id}/download-pdf` endpoint
- **Add authentication**: Use `fastapi-users` or JWT middleware on the backend
- **Add streaming**: Replace polling with Server-Sent Events for real-time chapter streaming
- **Add more models**: Edit `utils/ai_client.py` to add Anthropic, Mistral, etc.
