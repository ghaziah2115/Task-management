# Task Assignment - Backend

NestJS backend API with PostgreSQL database.

## Tech Stack

- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Socket.io (for real-time features)
- JWT Authentication
- Passport.js

## Getting Started

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/task_assignment?schema=public"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# App
PORT=3001
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:3000
```

### Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed database
npx prisma db seed
```

### Run Development Server

```bash
npm run start:dev
```

API will be available at [http://localhost:3001](http://localhost:3001).

## Project Structure

```
backend/
├── src/
│   ├── auth/            # Authentication module
│   ├── users/           # Users module
│   ├── tasks/           # Tasks module
│   ├── notifications/   # Notifications module
│   ├── prisma/          # Prisma service
│   └── main.ts         # Application entry point
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── migrations/     # Database migrations
└── package.json
```

## Available Scripts

- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run test` - Run tests
- `npm run lint` - Run ESLint

## API Documentation

Once running, API documentation (Swagger) is available at:
- http://localhost:3001/api/docs

## Deployment

Deployed on Railway. Connect your GitHub repository and configure environment variables.

