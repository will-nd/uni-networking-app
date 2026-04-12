# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

UniMate is a full-stack university social platform for students to connect with peers. It consists of:
- `/client` — React Native Expo mobile app (iOS, Android, Web)
- `/server` — Node.js/Express REST API + Socket.io backend with MongoDB

## Commands

### Client (`/client`)
```bash
npm start          # Start Expo dev server
npm run android    # Run on Android
npm run ios        # Run on iOS
npm run web        # Run in browser
npm run lint       # ESLint
```

### Server (`/server`)
```bash
npm run dev        # Start with nodemon (hot-reload)
npm start          # Run production server
```

The server requires a `.env` file with `MONGODB_URI`, `JWT_SECRET`, and `PORT=3000`.

## Architecture

### Client
Uses **Expo Router** for file-based routing under `/client/app/`. The tab layout is defined in `app/(tabs)/_layout.tsx`.

Source code is organized under `/client/src/`:
- `core/` — Shared screens, components, services, and hooks
- `universities/nottingham/` and `universities/hertfordshire/` — University-specific feature modules

Shared UI components live in `/client/components/`. Theme colors/fonts are in `/client/constants/theme.ts` with light/dark mode support.

### Server
Entry point is `/server/src/index.js`, which sets up Express, connects to MongoDB, and mounts routes.

Source code is organized under `/server/src/`:
- `core/models/` — Mongoose schemas (e.g., `User.js`)
- `core/controllers/` — Route handlers (e.g., `authController.js`)
- `core/routes/` and `core/middleware/` — Route definitions and middleware
- `universities/nottingham/` and `universities/hertfordshire/` — University-specific routes/logic

### Authentication
JWT-based auth (7-day expiry) with bcrypt password hashing. Registration enforces university email domain validation (`.nottingham.ac.uk`, `.herts.ac.uk`). The `User` model stores profile info, academic details (university, course, year), interests, and roles (`student` or `society_admin`).

### Real-time
Socket.io is integrated in the server for real-time communication (messaging/notifications).

## Multi-University Design
The project is designed for multi-tenancy: university-specific logic is isolated in `src/universities/<name>/` on both client and server, keeping shared/core logic separate.
