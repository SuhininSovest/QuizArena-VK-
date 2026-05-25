# Quiz App — Real-Time Quiz Application MVP

A real-time quiz platform where Organizers create quizzes and launch live sessions, and Participants join via a room code to answer questions in sync.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TailwindCSS 3, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Real-time | Socket.IO |
| Database | SQLite + Prisma ORM |
| Auth | JWT (JSON Web Tokens) |
| Infrastructure | Docker, Docker Compose |

## Quick Start (Docker)

```bash
# Clone and start everything
docker-compose up --build
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api
- **WebSocket**: ws://localhost:4000

## Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- npm

### Backend
```bash
cd server
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Organizer | organizer@test.com | password123 |
| Participant | player@test.com | password123 |

## Features

- **Authentication** — Register/Login with role selection (Organizer / Participant)
- **Quiz Management** — Create quizzes with multiple question types (Text, Image) and answer types (Single, Multiple choice)
- **Real-time Game Room** — Launch quizzes with unique room codes, participants join and play in sync
- **Live Scoring** — Time-based scoring with real-time leaderboard
- **Dashboards** — Role-aware dashboards showing quiz history and stats

## Project Structure

```
quiz-app/
├── docker-compose.yml      # Container orchestration
├── client/                  # Next.js frontend
│   ├── src/app/            # Pages (App Router)
│   ├── src/components/     # Reusable UI components
│   ├── src/hooks/          # Custom React hooks
│   ├── src/lib/            # Utilities (API, Socket, Auth)
│   └── src/types/          # TypeScript type definitions
├── server/                  # Express backend
│   ├── prisma/             # Database schema & seed
│   └── src/
│       ├── routes/         # REST API routes
│       ├── controllers/    # Request handlers
│       ├── services/       # Business logic
│       ├── socket/         # Socket.IO handlers
│       └── middleware/     # Auth & error handling
└── docs/                   # Documentation
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### Quizzes
- `GET /api/quizzes` — List quizzes
- `POST /api/quizzes` — Create quiz
- `GET /api/quizzes/:id` — Get quiz detail
- `PUT /api/quizzes/:id` — Update quiz
- `DELETE /api/quizzes/:id` — Delete quiz

### Sessions
- `GET /api/sessions` — Session history
- `GET /api/sessions/:id` — Session detail with leaderboard

## WebSocket Events

### Client → Server
- `create-room` — Organizer creates a game room
- `join-room` — Participant joins via room code
- `start-quiz` — Organizer starts the quiz
- `submit-answer` — Participant submits an answer
- `next-question` — Organizer advances to next question

### Server → Client
- `room-created` — Room created confirmation
- `joined` — Successfully joined room
- `player-joined` / `player-left` — Player roster updates
- `question` — New question broadcast
- `answer-result` — Individual answer feedback
- `question-results` — Question results for all
- `quiz-finished` — Final leaderboard

## License

MIT
