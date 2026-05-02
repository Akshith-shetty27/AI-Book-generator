#!/usr/bin/env bash
# start-all.sh — Start all three services in separate terminal tabs/windows
# Usage: chmod +x start-all.sh && ./start-all.sh

set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║       AI Book Generator — Startup        ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# ── Backend ──────────────────────────────────────
echo "▶ Starting FastAPI backend on :8000 ..."
cd "$ROOT/backend"

if [ ! -f ".env" ]; then
  echo ""
  echo "  ⚠  No .env file found in backend/."
  echo "     Copy .env.example to .env and add your GROQ_API_KEY."
  echo ""
  exit 1
fi

if [ ! -d "venv" ]; then
  echo "  Creating Python virtualenv..."
  python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt -q

# Run backend in background
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
echo "  Backend PID: $BACKEND_PID"
cd "$ROOT"

# ── React ─────────────────────────────────────────
echo ""
echo "▶ Starting React frontend on :3000 ..."
cd "$ROOT/frontend-react"
if [ ! -d "node_modules" ]; then
  echo "  Installing React dependencies..."
  npm install -q
fi
BROWSER=none npm start &
REACT_PID=$!
echo "  React PID: $REACT_PID"
cd "$ROOT"

# ── Angular ───────────────────────────────────────
echo ""
echo "▶ Starting Angular dashboard on :4200 ..."
cd "$ROOT/frontend-angular"
if [ ! -d "node_modules" ]; then
  echo "  Installing Angular dependencies..."
  npm install -q
fi
npx ng serve --port 4200 &
ANGULAR_PID=$!
echo "  Angular PID: $ANGULAR_PID"
cd "$ROOT"

echo ""
echo "══════════════════════════════════════════════"
echo "  ✦  React App      →  http://localhost:3000"
echo "  ✦  Admin Panel    →  http://localhost:4200"
echo "  ✦  API Docs       →  http://localhost:8000/docs"
echo "══════════════════════════════════════════════"
echo ""
echo "  Press Ctrl+C to stop all services."
echo ""

# Wait and clean up on exit
trap "echo ''; echo 'Stopping all services...'; kill $BACKEND_PID $REACT_PID $ANGULAR_PID 2>/dev/null; exit 0" INT TERM
wait
