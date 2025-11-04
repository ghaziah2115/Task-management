# Task Assignment - Frontend

Next.js 15 frontend application with App Router.

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- React Query (for data fetching)
- Socket.io-client (for real-time notifications)
- Zustand (for state management)

## Getting Started

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
frontend/
├── src/
│   ├── app/              # App Router pages
│   ├── components/       # React components
│   ├── lib/             # Utilities & configurations
│   ├── hooks/           # Custom React hooks
│   ├── store/           # State management
│   └── types/           # TypeScript types
├── public/              # Static assets
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Deployment

Deployed on Vercel. Connect your GitHub repository and deploy automatically.

