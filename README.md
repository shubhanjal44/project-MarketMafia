# Mini Compete

A small competitions service where organizers create events and participants register. Built with NestJS backend, Next.js frontend, and includes worker/cron job processing.

## Tech Stack

- **Monorepo**: Turborepo
- **Backend**: NestJS (TypeScript) + Prisma + PostgreSQL
- **Frontend**: Next.js (React) with minimal UI
- **Queue**: Redis + BullMQ
- **Infrastructure**: Docker Compose
- **Authentication**: JWT (email/password)

## Features

### API Endpoints

1. **POST /api/auth/signup** - User registration (participant/organizer)
2. **POST /api/auth/login** - User authentication
3. **POST /api/competitions** - Create competition (organizer only)
4. **POST /api/competitions/:id/register** - Register for competition (participant only)
5. **GET /api/competitions** - List all competitions
6. **GET /api/competitions/:id** - Get competition details

### Worker & Cron Jobs

- **Registration Confirmation Worker**: Processes registration confirmations via email simulation
- **Reminder Cron Job**: Sends reminders for competitions starting in 24 hours
- **Cleanup Cron Job**: Removes old mailbox entries and failed jobs

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ (for local development)

### Using Docker Compose (Recommended)

1. Clone the repository
2. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

3. Start all services:
   ```bash
   npm run docker:up
   ```

4. The services will be available at:
   - Backend API: http://localhost:3000
   - Frontend: http://localhost:3001
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

### Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start PostgreSQL and Redis:
   ```bash
   docker-compose up postgres redis -d
   ```

3. Set up the database:
   ```bash
   cd apps/backend
   npx prisma migrate dev
   npx prisma seed
   ```

4. Start development servers:
   ```bash
   npm run dev
   ```

## Project Structure

```
├── apps/
│   ├── backend/          # NestJS API server
│   │   ├── src/
│   │   │   ├── auth/     # Authentication module
│   │   │   ├── competitions/ # Competition management
│   │   │   ├── queue/    # BullMQ workers
│   │   │   ├── cron/     # Scheduled jobs
│   │   │   └── prisma/   # Database service
│   │   └── prisma/       # Database schema & migrations
│   └── frontend/         # Next.js web app
│       └── src/pages/    # React pages
├── docker-compose.yml    # Infrastructure setup
└── turbo.json           # Monorepo configuration
```

## Key Features

### Concurrency Control
- Registration endpoint uses database transactions with row locking
- Prevents overselling under concurrent requests
- Idempotent registration with `Idempotency-Key` header support

### Queue Processing
- BullMQ for reliable job processing
- Exponential backoff retry logic
- Dead letter queue for failed jobs
- Email simulation via mailbox table

### Scheduled Jobs
- Reminder notifications for upcoming competitions
- Automatic cleanup of old data
- Configurable cron schedules (dev vs production)

## Testing

### Test Users (after seeding)
- **Organizer**: organizer@test.com / password123
- **Participant 1**: participant1@test.com / password123
- **Participant 2**: participant2@test.com / password123

### API Testing
Use the frontend UI or tools like Postman/curl to test the API endpoints.

## Environment Variables

See `.env.example` for all required environment variables.

## Development Notes

- The frontend is intentionally minimal - focus is on backend functionality
- Email sending is simulated by storing messages in a `mailboxes` table
- Cron jobs run every minute in development for easier testing
- All database operations use Prisma for type safety
- JWT tokens expire after 24 hours

## Production Considerations

- Change JWT_SECRET to a secure random value
- Use proper email service instead of mailbox simulation
- Configure appropriate cron schedules
- Set up proper logging and monitoring
- Use environment-specific database URLs
- Enable SSL/TLS for production deployments