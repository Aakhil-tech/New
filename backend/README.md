# Backend API for Child-Friendly Learning Disability App

This is the backend server for the Child-Friendly Learning Disability App, built with Node.js, Express, and TypeScript.

## Features

- RESTful API for managing child profiles
- Session data tracking (game results, scores)
- Game settings management
- Parent authentication (PIN-based)
- JSON file-based data storage (easy to upgrade to a database later)

## API Endpoints

### Health Check
- `GET /health` - Check server status

### Profiles
- `GET /api/profiles` - Get all profiles
- `GET /api/profiles/:id` - Get a specific profile
- `POST /api/profiles` - Create a new profile
- `PUT /api/profiles/:id` - Update a profile
- `DELETE /api/profiles/:id` - Delete a profile

### Sessions
- `GET /api/sessions` - Get all sessions (optional `?profileId=xxx` query param)
- `GET /api/sessions/:id` - Get a specific session
- `GET /api/sessions/profile/:profileId` - Get all sessions for a profile
- `POST /api/sessions` - Create a new session

### Settings
- `GET /api/settings/:profileId` - Get settings for a profile
- `POST /api/settings/:profileId` - Create or update settings
- `PUT /api/settings/:profileId` - Update settings (partial)

### Authentication
- `POST /api/auth/verify` - Verify a PIN
- `POST /api/auth/pin` - Set or update a PIN

## Setup and Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Copy the environment file (optional):
```bash
copy .env.example .env
```

4. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:3001` by default.

## Available Scripts

- `npm run dev` - Start the development server with hot reload
- `npm run build` - Build the TypeScript code
- `npm start` - Start the production server (requires build first)
- `npm run type-check` - Type check without building

## Data Storage

Currently, the backend uses JSON files for data storage in the `data/` directory:
- `profiles.json` - Child profiles
- `sessions.json` - Game sessions
- `settings.json` - Game settings
- `auth.json` - Parent authentication data

**Note:** In production, consider using a proper database (PostgreSQL, MongoDB, etc.) for better performance and reliability.

## Environment Variables

### Backend Variables
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:5173)

### Frontend Variables (for Vite)
- `VITE_API_URL` - Backend API URL (default: http://localhost:3001)
- `VITE_OPENAI_API_KEY` - (Optional) OpenAI API key for generative AI question generation
- `VITE_AI_API_URL` - (Optional) AI API endpoint (default: https://api.openai.com/v1/chat/completions)

**Note:** If AI API key is not provided, the app will use rule-based question generation.

## Development

The backend is set up to work with the frontend React app. Make sure CORS is properly configured if your frontend runs on a different port.

## Security Notes

- PINs are currently stored in plain text. In production, use proper hashing (bcrypt, argon2, etc.)
- Add authentication middleware for protected routes
- Validate and sanitize all inputs
- Consider rate limiting for API endpoints
