# Execute Shine Grow

Transitional housing education platform with gamified learning experience.

## Getting Started

Prerequisites: Node.js & npm ([install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating))

```sh
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to project directory
cd execute-shine-grow

# Install dependencies
npm i

# Start development server
npm run dev
```

## Development Mode: Using Mock Data

For local development and testing, you can use mock data instead of connecting to Supabase. This is useful when:
- Working on UI/UX without affecting production data
- Testing features offline
- Demonstrating the app without database setup
- Onboarding new developers

### Quick Start with Mock Data

1. Open the settings panel (gear icon in sidebar or navbar)
2. Toggle "Use Mock Data" to ON
3. Refresh the page to load mock data

You'll now see:
- Sample levels and lessons
- Mock user profiles
- Simulated leaderboard data
- Test cohort members

### Switching Back to Production

1. Open settings panel
2. Toggle "Use Mock Data" to OFF
3. Refresh the page to reconnect to Supabase

### How It Works

The mock data toggle is saved in `localStorage` and checked by:
- `usePlatform()` hook - Provides mock levels, user, and cohort data
- `useProgressV2()` hook - Simulates lesson/task completion
- `useLeaderboard()` hook - Returns mock leaderboard rankings
- `useCommunity()` hook - Provides sample posts and comments

All mock data is defined in `src/data/mockData.ts`.

**Note:** Mock data changes are not persisted. Refreshing the page will reset all mock progress.


## Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **UI:** shadcn/ui, Tailwind CSS, Radix UI
- **Backend:** Supabase (PostgreSQL, Auth, Storage)
- **State:** React Query (@tanstack/react-query)
- **Routing:** React Router v6

## Documentation

See `CLAUDE.md` for comprehensive project documentation including:
- Architecture overview
- Development workflows
- Common tasks and patterns
- Testing procedures

## 1.0