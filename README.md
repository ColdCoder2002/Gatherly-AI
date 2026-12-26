# Gatherly

Event management platform. Organizers create events and sell tickets, attendees book and get a QR ticket, and door staff check people in by scanning it.

## Features

- Email and Google login with rotating refresh tokens
- Event drafts, publishing, search and "near me"
- Free and paid tickets (Razorpay) with seat holds that prevent overselling
- QR and PDF tickets, camera check-in, live attendance
- Email queue, reminders and in-app notifications
- Sales analytics, AI descriptions and summaries
- Free and Pro plans, dark mode

## Stack

React, Vite, Tailwind, React Query, Zustand | Node.js, Express, MongoDB, Redis (Bull), Socket.io | Cloudinary, Razorpay, Vercel

## Run locally

Needs Node.js 20.19+ and a MongoDB replica set (MongoDB Atlas works). Transactions do not run on a standalone server.

```bash
cd Backend && cp .env.example .env   # fill in the values
npm install && npm run dev           # http://localhost:8000

cd Frontend && npm install && npm run dev   # http://localhost:5173
```

Redis, Razorpay, Google and AI keys are optional. Features without a key are switched off.

## Deploy

`vercel --prod` deploys the frontend and the API as one project. Live updates then use polling. For WebSockets, the email queue and hourly reminders, run `Backend` on an always-on host with `npm start` and set `VITE_SOCKET_URL` to its address.
