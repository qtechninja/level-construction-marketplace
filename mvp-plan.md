# MVP Plan: Level — Construction Marketplace

## Description
A lean marketplace demo where contractors post jobs and engineers submit bids, with an integrated project messaging room — mirroring the core Level MVP flow.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Job posting board — contractors create construction jobs with title, trade, budget, and location
2. Bidding system — engineers/architects submit proposals with price and timeline; contractor reviews and accepts
3. Project messaging room — per-job thread for coordination between contractor and the awarded bidder
4. Profiles & search/filter — role-based profiles (contractor/engineer) with search by trade and location
5. Live weather banner — location-based weather strip on the job view, signalling site-condition awareness

## Pages
- Dashboard
- Job Board
- Job Detail & Bids
- Post Job
- Project Room
- Profile

## API Endpoints
- GET /api/jobs
- POST /api/jobs
- GET /api/jobs/:id
- GET /api/jobs/:id/bids
- POST /api/jobs/:id/bids
- POST /api/bids/:id/accept
- GET /api/jobs/:id/messages
- POST /api/jobs/:id/messages
- GET /api/profiles/:id
- GET /api/weather

## Data Models
### User
Fields: id, name, role, trade, location, bio, createdAt

### Job
Fields: id, userId, title, description, trade, budget, location, status, createdAt

### Bid
Fields: id, jobId, userId, amount, timeline, note, status, createdAt

### Message
Fields: id, jobId, senderId, body, createdAt
