# Development Quick Links

## Test Pages

### Submission Attempts Test
- **URL:** http://localhost:5173/test-submissions
- **Purpose:** Test Canvas-style submission system
- **Features:** Submit multiple attempts, view history, test limits

### How to Access During Development

Option 1: Direct URL
- Just type `/test-submissions` in your browser

Option 2: Bookmark
- Bookmark http://localhost:5173/test-submissions for quick access

Option 3: Add to Sidebar (Temporary)
- Edit `src/components/Sidebar.tsx`
- Add to `navItems` array (line 22):
```typescript
const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { id: 'journey', label: 'Journey Map', icon: Route, path: '/journey' },
  { id: 'test', label: '🧪 Test Submissions', icon: BookOpen, path: '/test-submissions' }, // ADD THIS
  // ... rest of items
];
```

**Remember to remove this before production!**

## Other Development URLs

- Dashboard: http://localhost:5173/dashboard
- Onboarding: http://localhost:5173/onboarding
- Auth: http://localhost:5173/auth
- Journey: http://localhost:5173/journey
- Feed: http://localhost:5173/feed
