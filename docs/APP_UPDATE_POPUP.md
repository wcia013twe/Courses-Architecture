# App Update Popup System

A version-tracked popup system that displays release notes once per app update.

## Overview

The App Update Popup automatically shows to users when they load the app after a version update. Each user sees the popup exactly once per version, with the display state tracked in localStorage.

## Architecture

```
package.json (version: "1.0.0")
    ↓
vite.config.ts (injects VITE_APP_VERSION)
    ↓
src/data/appUpdates.ts (static release notes)
    ↓
src/components/AppUpdatePopup.tsx (popup component)
    ↓
localStorage (tracks last seen version per user)
```

## Files

### Core Files
- `src/components/AppUpdatePopup.tsx` - Main popup component with version tracking logic
- `src/data/appUpdates.ts` - Static release notes data (like `levels.ts`)
- `vite.config.ts` - Injects version from package.json at build time

### Integration
- `src/App.tsx` - AppUpdatePopup component is rendered at root level
- `package.json` - Source of truth for version number

## How It Works

1. **Version injection**: `vite.config.ts` reads version from `package.json` and injects it as `import.meta.env.VITE_APP_VERSION`
2. **Version comparison**: On app load, `AppUpdatePopup` compares current version to `localStorage.getItem('thh_last_seen_version')`
3. **Show popup**: If versions don't match (or no version stored), popup displays with release notes from `appUpdates.ts`
4. **Track dismissal**: When user clicks "Got it", current version is saved to localStorage
5. **One-time display**: Popup won't show again until version changes

## Adding New Release Notes

### Step 1: Update Version
Edit `package.json`:
```json
{
  "version": "1.1.0"  // Increment version
}
```

### Step 2: Add Release Notes
Edit `src/data/appUpdates.ts` and add new entry at the **top** of the array:

```typescript
export const appUpdates: AppUpdate[] = [
  {
    version: '1.1.0',  // Must match package.json version
    date: '2026-02-15',  // Release date (ISO format)
    title: 'February Update',  // Optional custom title
    description: 'New features and improvements',  // Optional subtitle
    gif: 'https://example.com/demo.gif',  // Optional GIF URL (shown at bottom)
    features: [
      {
        title: 'New Feature Name',
        description: 'Description of what this feature does',
        type: 'new'  // See "Feature Types" below for all options
      },
      {
        title: 'Performance Boost',
        description: 'Faster page loads and smoother animations',
        type: 'performance'
      },
      {
        title: 'Redesigned Dashboard',
        description: 'Fresh new look with improved navigation',
        type: 'design'
      }
    ],
    breaking: [  // Optional - breaking changes
      'API endpoint /api/old is removed, use /api/new instead'
    ],
    migration: 'Run `npm run migrate` to update your database'  // Optional
  },
  // ... older versions below
];
```

### Step 3: Build & Deploy
```bash
npm run build
# Deploy as usual
```

## Feature Types & Styling

Each feature has a `type` that controls the badge and icon:

| Type | Badge Color | Icon | Use For |
|------|-------------|------|---------|
| `new` | Primary (blue) | Sparkles ✨ | Brand new features |
| `feature` | Primary (blue) | Zap ⚡ | Major feature additions |
| `improvement` | Secondary (gray) | TrendingUp 📈 | Enhancements to existing features |
| `performance` | Secondary (gray) | Gauge 🏎️ | Speed/performance improvements |
| `design` | Outline | Palette 🎨 | UI/UX design changes |
| `security` | Primary (blue) | Shield 🛡️ | Security enhancements |
| `update` | Secondary (gray) | RefreshCw 🔄 | Updates to dependencies/systems |
| `fix` | Outline | Bug 🐛 | Bug fixes |
| `removal` | Outline | Trash2 🗑️ | Deprecated/removed features |

**Pro Tip:** Use `new` or `feature` for major announcements, `improvement`/`performance` for enhancements, and `fix` for bug fixes.

## Testing Locally

### Method 1: Clear localStorage
```javascript
// In browser DevTools console:
localStorage.removeItem('thh_last_seen_version');
// Refresh page
```

### Method 2: Change Version
1. Edit `package.json` to a different version (e.g., "1.0.1")
2. Restart dev server: `npm run dev`
3. Refresh page

### Method 3: Force Show
Temporarily edit `AppUpdatePopup.tsx`:
```typescript
useEffect(() => {
  setIsOpen(true);  // Always show for testing
}, []);
```

## User Experience

### First Visit
- No version stored in localStorage
- Popup shows with latest release notes

### After Update
- User last saw version "1.0.0"
- App updates to "1.1.0"
- Popup shows with v1.1.0 release notes
- User clicks "Got it"
- localStorage stores "1.1.0"
- Popup won't show again until next version

### Same Version
- localStorage has "1.1.0"
- User refreshes or revisits app (still v1.1.0)
- No popup shown

## Design Decisions

### Why Static Data File?
Following the same pattern as `src/data/levels.ts`:
- **Version controlled**: Release notes tracked in git history
- **Type-safe**: TypeScript interfaces prevent errors
- **No database**: No RPC calls, no server-side logic needed
- **Instant load**: No network request, data bundled with app
- **Easy to edit**: Just update TypeScript file

### Why localStorage?
- **Per-user tracking**: Each user's last seen version is independent
- **No auth required**: Works even if user logs out/in
- **Persistent**: Survives browser refreshes and tab closes
- **Privacy-friendly**: No server-side user tracking needed

### Why package.json Version?
- **Single source of truth**: Version comes from standard location
- **Build-time injection**: No runtime overhead
- **Git-tracked**: Version changes appear in git history
- **Standard practice**: Follows npm/semantic versioning conventions

## Customization

### Adding a GIF or Image
Show a visual preview of new features at the bottom of the release notes:

```typescript
{
  version: '1.2.0',
  gif: 'https://your-cdn.com/feature-demo.gif',  // Can be GIF, PNG, JPG, etc.
  features: [...]
}
```

**Tips for GIFs:**
- Use services like Giphy, Imgur, or your own CDN
- Keep file size under 5MB for fast loading
- Recommended dimensions: 800-1200px wide
- Show the feature in action (e.g., new animation, UI change)
- GIFs appear at the bottom, after all text content

**Example GIF URLs:**
- `https://i.giphy.com/media/your-gif-id/giphy.gif`
- `https://i.imgur.com/abc123.gif`
- `https://yourdomain.com/assets/release-1.2.0.gif`

### Custom Title & Description
```typescript
{
  version: '2.0.0',
  title: 'Major Redesign',  // Instead of "What's New in v2.0.0"
  description: 'A fresh new look for the platform',
  features: [...]
}
```

### Breaking Changes
```typescript
{
  version: '2.0.0',
  features: [...],
  breaking: [
    'Old API endpoints have been removed',
    'Profile structure has changed - you may need to update your profile'
  ]
}
```

### Migration Instructions
```typescript
{
  version: '2.0.0',
  features: [...],
  migration: 'Please visit Settings > Profile to complete your profile migration'
}
```

## Troubleshooting

### Popup not showing after update
1. Check `package.json` version matches `appUpdates.ts` version
2. Clear localStorage and refresh: `localStorage.removeItem('thh_last_seen_version')`
3. Check browser console for errors
4. Verify `import.meta.env.VITE_APP_VERSION` is set (should log in DevTools)

### Popup showing on every page load
1. Check localStorage is working: `localStorage.setItem('test', 'value')`
2. Ensure `handleDismiss()` is being called when clicking "Got it"
3. Check for console errors

### Version mismatch
1. Restart dev server after changing `package.json` version
2. Clear browser cache
3. Verify `vite.config.ts` is correctly injecting version

## Future Enhancements

Possible improvements:
- Add "Don't show this again" checkbox
- Add "View all updates" link to see history
- Add images/videos to release notes
- Add "What's New" page in Settings
- Track which features user has seen
- Add analytics for engagement tracking

## Best Practices

1. **Keep release notes concise**: 3-5 features max per release
2. **Focus on user benefits**: "Faster page loads" not "Optimized React rendering"
3. **Use clear language**: Avoid technical jargon
4. **Update regularly**: Don't save up months of changes
5. **Test before deploy**: Always test popup locally first
6. **Semantic versioning**: Follow semver (major.minor.patch)
