# MVP Plan: Level — Construction Marketplace

## Description
A web demo of Level, a construction marketplace connecting contractors and engineers through job postings, competitive bidding, and a real-time project messaging room.

## Tech Stack
- **frontend**: React + Vite + Tailwind CSS
- **backend**: Node.js + Express
- **database**: SQLite (better-sqlite3)
- **testing**: Playwright

## Features
1. Job Board — contractors post jobs with trade type, location, budget, and deadline; engineers/contractors browse and filter by trade or location
2. Bid Submission — authenticated users submit structured proposals with price, timeline, and a short pitch; job owner sees all bids ranked by price
3. User Profiles — role-based profiles (Contractor / Engineer / Architect) with trade skills, bio, and past project count
4. Project Room — per-job messaging thread that unlocks when a bid is accepted; supports file/photo attachment previews
5. Weather Banner — live weather widget on the job detail page using the job's city, so field workers see site conditions at a glance

## Pages
- Feed
- Post a Job
- Job Detail + Bids
- Project Room
- Profile

## API Endpoints
- POST /api/auth/register
- POST /api/auth/login
- GET /api/jobs
- POST /api/jobs
- GET /api/jobs/:id
- POST /api/jobs/:id/bids
- PATCH /api/jobs/:id/bids/:bidId/accept
- GET /api/jobs/:id/messages
- POST /api/jobs/:id/messages
- GET /api/users/:id
- GET /api/weather?city=:city

## Data Models
### User
Fields: id, name, email, passwordHash, role, skills, bio, createdAt

### Job
Fields: id, ownerId, title, description, trade, city, budgetMin, budgetMax, deadline, status, createdAt

### Bid
Fields: id, jobId, bidderId, price, timeline, pitch, status, createdAt

### Message
Fields: id, jobId, senderId, body, attachmentUrl, createdAt
