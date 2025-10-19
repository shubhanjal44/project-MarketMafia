# Mini Compete - Setup & Running Guide

## Prerequisites

Before running the application, make sure you have:

1. **Docker & Docker Compose** installed
   - Download from: https://www.docker.com/products/docker-desktop
   - Verify installation: `docker --version` and `docker-compose --version`

2. **Node.js 18+** (for local development)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

## Quick Start (Recommended)

### Option 1: Using Docker Compose (Easiest)

1. **Clone and navigate to the project:**
   ```bash
   cd c:/Users/user/Desktop/Repos/Project-marketmafia
   ```

2. **Set up environment variables:**
   ```bash
   copy .env.example .env
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start all services with Docker:**
   ```bash
   npm run docker:up
   ```
   
   This will start:
   - PostgreSQL database (port 5432)
   - Redis (port 6379)
   - Backend API (port 3000)
   - Frontend (port 3001)

5. **Access the application:**
   - **Frontend**: http://localhost:3001
   - **Backend API**: http://localhost:3000/api
   - **API Documentation**: http://localhost:3000/api (you can test endpoints here)

6. **Stop the application:**
   ```bash
   npm run docker:down
   ```

### Option 2: Local Development

If you prefer to run services locally:

1. **Start only database services:**
   ```bash
   docker-compose up postgres redis -d
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up the database:**
   ```bash
   cd apps/backend
   npx prisma generate
   npx prisma migrate dev
   npx prisma seed
   cd ../..
   ```

4. **Start development servers:**
   ```bash
   npm run dev
   ```

## Testing the Application

### Test Users (Created by seed script)
- **Organizer**: `organizer@test.com` / `password123`
- **Participant 1**: `participant1@test.com` / `password123`
- **Participant 2**: `participant2@test.com` / `password123`

### API Testing with curl

1. **Sign up a new user:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{
       "name": "John Doe",
       "email": "john@example.com",
       "password": "password123",
       "role": "PARTICIPANT"
     }'
   ```

2. **Login:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "organizer@test.com",
       "password": "password123"
     }'
   ```

3. **Create a competition (as organizer):**
   ```bash
   curl -X POST http://localhost:3000/api/competitions \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -d '{
       "title": "Coding Challenge 2024",
       "description": "A competitive programming challenge",
       "tags": ["programming", "algorithms"],
       "capacity": 50,
       "regDeadline": "2024-12-31T23:59:59.000Z"
     }'
   ```

4. **Register for a competition (as participant):**
   ```bash
   curl -X POST http://localhost:3000/api/competitions/COMPETITION_ID/register \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -H "Idempotency-Key: unique-key-123"
   ```

## Troubleshooting

### Common Issues

1. **Port already in use:**
   - Stop any services running on ports 3000, 3001, 5432, or 6379
   - Or modify ports in `docker-compose.yml`

2. **Docker permission issues:**
   - Make sure Docker Desktop is running
   - Try running commands as administrator

3. **Database connection issues:**
   - Ensure PostgreSQL container is running: `docker ps`
   - Check logs: `docker-compose logs postgres`

4. **Dependencies not installing:**
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and reinstall: `rm -rf node_modules && npm install`

### Viewing Logs

- **All services**: `docker-compose logs -f`
- **Backend only**: `docker-compose logs -f backend`
- **Database only**: `docker-compose logs -f postgres`

### Database Management

- **View database**: Connect to PostgreSQL at `localhost:5432`
  - Database: `minicompete`
  - Username: `postgres`
  - Password: `postgres`

- **Reset database**:
  ```bash
  cd apps/backend
  npx prisma migrate reset
  npx prisma seed
  ```

## Development Commands

- `npm run dev` - Start development servers
- `npm run build` - Build all applications
- `npm run lint` - Run linting
- `npm run docker:up` - Start with Docker Compose
- `npm run docker:down` - Stop Docker services
- `npm run docker:logs` - View Docker logs

## Project Structure

```
mini-compete/
├── apps/
│   ├── backend/          # NestJS API
│   └── frontend/         # Next.js web app
├── docker-compose.yml    # Infrastructure
├── .env.example         # Environment template
└── README.md           # Project documentation
```

## Next Steps

1. Visit http://localhost:3001 to see the frontend
2. Use the test credentials to login
3. Create competitions as an organizer
4. Register for competitions as a participant
5. Check the mailbox table in the database to see simulated emails

The application includes worker queues, cron jobs, and all the features specified in the assignment!