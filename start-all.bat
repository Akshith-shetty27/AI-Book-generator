@echo off
echo.
echo ╔══════════════════════════════════════════╗
echo ║       AI Book Generator — Startup        ║
echo ╚══════════════════════════════════════════╝
echo.

set ROOT=%~dp0

:: ── Backend ──────────────────────────────────────
echo [1/3] Starting FastAPI backend on :8000 ...
if not exist "%ROOT%backend\.env" (
  echo.
  echo  WARNING: No .env file found in backend\
  echo  Copy .env.example to .env and add your GROQ_API_KEY
  echo.
  pause
  exit /b 1
)

if not exist "%ROOT%backend\venv\" (
  echo   Creating Python virtualenv...
  cd /d "%ROOT%backend"
  python -m venv venv
)

start "FastAPI Backend" cmd /k "cd /d %ROOT%backend && venv\Scripts\activate && pip install -r requirements.txt -q && uvicorn main:app --reload --port 8000"

:: ── React ─────────────────────────────────────────
echo [2/3] Starting React frontend on :3000 ...
if not exist "%ROOT%frontend-react\node_modules\" (
  echo   Installing React dependencies...
  cd /d "%ROOT%frontend-react"
  npm install
)
start "React Frontend" cmd /k "cd /d %ROOT%frontend-react && set BROWSER=none && npm start"

:: ── Angular ───────────────────────────────────────
echo [3/3] Starting Angular dashboard on :4200 ...
if not exist "%ROOT%frontend-angular\node_modules\" (
  echo   Installing Angular dependencies...
  cd /d "%ROOT%frontend-angular"
  npm install
)
start "Angular Dashboard" cmd /k "cd /d %ROOT%frontend-angular && npx ng serve --port 4200"

echo.
echo ══════════════════════════════════════════════
echo   React App    -^>  http://localhost:3000
echo   Admin Panel  -^>  http://localhost:4200
echo   API Docs     -^>  http://localhost:8000/docs
echo ══════════════════════════════════════════════
echo.
echo Three terminal windows have been opened.
echo Close them individually to stop each service.
echo.
pause
