# How to Run Mini Compete - Network Issues Workaround

Since you're experiencing Docker network/proxy issues, here are alternative ways to run the application:

## Option 1: Local Development (Recommended)

### Step 1: Start Database Services Only
```bash
# Use the simple docker-compose file for just databases
docker-compose -f docker-compose.simple.yml up -d
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Set up Environment
```bash
copy .env.example .env
```

### Step 4: Set up Database
```bash
cd apps/backend
npx prisma generate
npx prisma migrate dev --name init
npx prisma seed
cd ../..
```

### Step 5: Start Development Servers
```bash
# This will start both backend and frontend
npm run dev
```

## Option 2: Manual Setup (If Docker doesn't work)

### Install PostgreSQL and Redis locally:

1. **PostgreSQL**: Download from https://www.postgresql.org/download/
   - Create database: `minicompete`
   - User: `postgres`, Password: `postgres`

2. **Redis**: Download from https://redis.io/download
   - Run on default port 6379

### Then follow steps 2-5 from Option 1

## Option 3: Use Online Database (Easiest)

### Step 1: Update .env file
Replace the DATABASE_URL in `.env` with a free PostgreSQL service:
```
DATABASE_URL="postgresql://username:password@hostname:5432/database"
```

You can get a free PostgreSQL database from:
- **Supabase**: https://supabase.com (recommended)
- **Railway**: https://railway.app
- **Neon**: https://neon.tech

### Step 2: Skip Redis (Optional)
Comment out Redis-related code in `apps/backend/src/app.module.ts`:
```typescript
// BullModule.forRoot({
//   redis: {
//     host: process.env.REDIS_HOST || 'localhost',
//     port: parseInt(process.env.REDIS_PORT) || 6379,
//   },
// }),
```

### Step 3: Run the application
```bash
npm install
cd apps/backend
npx prisma generate
npx prisma migrate dev --name init
npx prisma seed
cd ../..
npm run dev
```

## Accessing the Application

Once running, you can access:
- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000

## Test the API

### 1. Login as organizer:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "organizer@test.com", "password": "password123"}'
```

### 2. Create a competition (use the token from step 1):
```bash
curl -X POST http://localhost:3000/api/competitions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Test Competition",
    "description": "A test competition",
    "tags": ["test"],
    "capacity": 10,
    "regDeadline": "2024-12-31T23:59:59.000Z"
  }'
```

### 3. View competitions:
```bash
curl http://localhost:3000/api/competitions
```

## Troubleshooting

### If you get "Cannot find module" errors:
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules
rm -rf apps/*/node_modules
npm install
```

### If database connection fails:
- Check if PostgreSQL is running
- Verify the DATABASE_URL in .env
- Make sure the database `minicompete` exists

### If ports are in use:
- Change ports in package.json scripts
- Backend: modify `apps/backend/src/main.ts`
- Frontend: modify `apps/frontend/package.json`

## What Each Command Does

- `npm install` - Installs all dependencies for the monorepo
- `npx prisma generate` - Generates Prisma client from schema
- `npx prisma migrate dev` - Creates database tables
- `npx prisma seed` - Adds test data
- `npm run dev` - Starts both backend (port 3000) and frontend (port 3001)

The application includes all the required features:
- JWT authentication
- Competition management
- Registration with concurrency control
- Worker queues (if Redis is available)
- Cron jobs for reminders
- Complete REST API

Try Option 1 first - it should work even with network restrictions!