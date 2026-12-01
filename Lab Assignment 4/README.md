# Lab Assignment 4 - Secure Connect and Communication Platform

Node.js + Express + JWT + bcrypt + dotenv + Socket.IO + EventEmitter.
Data is stored in `data/db.json` (no database installation needed).

## Run
1. Install Node.js 18+ (https://nodejs.org)
2. In this folder: `npm install`
3. `npm start`  ->  http://localhost:5000
4. (optional) in a second terminal: `npm test`

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | - | Register (bcrypt hashed) |
| POST | /api/auth/login | - | Returns JWT + sets cookie |
| POST | /api/auth/logout | - | Clears cookie |
| GET | /api/auth/me | JWT | Current user |
| POST/GET | /api/notes | JWT | Create / list own notes |
| GET/PUT/DELETE | /api/notes/:id | JWT | One note (owner or admin) |
| GET | /api/admin/users | JWT + admin | RBAC demo |

Send the token as `Authorization: Bearer <token>` (or the `token` cookie in Postman).
Signing up with the email in `ADMIN_EMAIL` (.env) creates an admin.

## Real-time chat
Open http://localhost:5000 in two browser windows, sign up / log in, and chat.
Socket events: `joinRoom`, `chatMessage`, `system`. Sockets require the JWT.
