# Stubs: Event Ticket Booking System
FastAPI + SQLite backend with JWT auth, and a React + Tailwind frontend. Users search events, book and cancel tickets; admins manage events and seats.

## Run
Backend (Python 3.10+):

    cd backend
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    export JWT_SECRET="a-long-random-string-of-32-chars-or-more"   # optional; logins reset on restart without it
    uvicorn app.main:create_app --factory --reload

Frontend (Node 20.19+), in a second terminal:

    cd frontend && npm install && npm run dev

Open http://localhost:5173. To make an admin: register, run `python -m app.main you@example.com` in `backend`, then log in again.

## Tests
    cd backend && pytest --cov=app
Results: [TEST_REPORT.txt](TEST_REPORT.txt). API docs: http://localhost:8000/docs

## Design notes
- Seats are reduced with a conditional UPDATE in the same transaction as the booking, so events cannot be oversold.
- Times are stored in UTC; date filters use UTC dates.
- Events with bookings cannot be deleted, to keep booking records.

## Screenshots
_To be added._

## My AI Usage
- **Tool:** Claude (Anthropic).
- **How:** I gave Claude the assessment PDF and asked it to build the project. It generated the backend, tests, frontend, commits and this README.
- **Reflection:** _To be written by me._
