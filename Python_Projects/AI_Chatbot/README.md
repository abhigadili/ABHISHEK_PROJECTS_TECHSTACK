# Project 1 – AI Chatbot
FastAPI + OpenAI + MySQL backend, React + TypeScript frontend. **Start here: [docs/README.md](docs/README.md).**

Quick start (after configuring `backend/.env` and creating the MySQL database – see docs):
```bash
cd backend && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt && alembic upgrade head
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# new terminal
cd frontend && npm install && npm run dev      # http://localhost:5173
```
