import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getLatestUpdate, type AppUpdate } from '@/data/appUpdates';
import {
  Sparkles,
  TrendingUp,
  Bug,
  Zap,
  Gauge,
  Palette,
  Shield,
  RefreshCw,
  Trash2
} from 'lucide-react';

const VERSION_KEY = 'thh_last_seen_version';

function getVersionFromPackageJson(): string {
  // This will be replaced at build time by Vite
  // Or you can manually set VITE_APP_VERSION in .env
  return import.meta.env.VITE_APP_VERSION || '0.0.0';
}

function ReleaseNotes({ update }: { update: AppUpdate }) {
  const getFeatureIcon = (type?: 'new' | 'improvement' | 'fix' | 'feature' | 'performance' | 'design' | 'security' | 'update' | 'removal') => {
    switch (type) {
      case 'new':
        return <Sparkles className="w-4 h-4" />;
      case 'feature':
        return <Zap className="w-4 h-4" />;
      case 'improvement':
        return <TrendingUp className="w-4 h-4" />;
      case 'performance':
        return <Gauge className="w-4 h-4" />;
      case 'design':
        return <Palette className="w-4 h-4" />;
      case 'security':
        return <Shield className="w-4 h-4" />;
      case 'update':
        return <RefreshCw className="w-4 h-4" />;
      case 'fix':
        return <Bug className="w-4 h-4" />;
      case 'removal':
        return <Trash2 className="w-4 h-4" />;
      default:
        return <Sparkles className="w-4 h-4" />;
    }
  };

  const getFeatureBadgeVariant = (type?: 'new' | 'improvement' | 'fix' | 'feature' | 'performance' | 'design' | 'security' | 'update' | 'removal') => {
    switch (type) {
      case 'new':
      case 'feature':
        return 'default';
      case 'improvement':
      case 'performance':
      case 'update':
        return 'secondary';
      case 'design':
        return 'outline';
      case 'security':
        return 'default';
      case 'fix':
      case 'removal':
        return 'outline';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Release date */}
      <p className="text-sm text-muted-foreground">
        Released on {new Date(update.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}
      </p>

      {/* Features */}
      <div className="space-y-4">
        {update.features.map((feature, index) => (
          <div key={index} className="flex gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {getFeatureIcon(feature.type)}
            </div>
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-sm">{feature.title}</h4>
                {feature.type && (
                  <Badge variant={getFeatureBadgeVariant(feature.type)} className="text-xs">
                    {feature.type}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Breaking changes */}
      {update.breaking && update.breaking.length > 0 && (
        <div className="border-l-4 border-yellow-500 pl-4 py-2 bg-yellow-50 dark:bg-yellow-950/20 rounded-r">
          <h4 className="font-semibold text-sm mb-2 text-yellow-800 dark:text-yellow-200">
            Breaking Changes
          </h4>
          <ul className="list-disc list-inside space-y-1 text-sm text-yellow-700 dark:text-yellow-300">
            {update.breaking.map((change, index) => (
              <li key={index}>{change}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Migration instructions */}
      {update.migration && (
        <div className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 dark:bg-blue-950/20 rounded-r">
          <h4 className="font-semibold text-sm mb-2 text-blue-800 dark:text-blue-200">
            Migration Required
          </h4>
          <p className="text-sm text-blue-700 dark:text-blue-300">
            {update.migration}
          </p>
        </div>
      )}

      {/* Optional GIF */}
      {update.gif && (
        <div className="rounded-lg overflow-hidden border border-border">
          <img
            src={update.gif}
            alt="Release feature preview"
            className="w-full h-auto"
          />
        </div>
      )}
    </div>
  );
}

/**
 * AppUpdatePopup - Shows a dialog once per app version update
 *
 * **How it works:**
 * 1. Reads current app version from package.json via VITE_APP_VERSION
 * 2. Compares to last seen version stored in localStorage
 * 3. Shows popup if versions don't match
 * 4. Displays release notes from src/data/appUpdates.ts
 * 5. Stores current version when dismissed
 *
 * **To add new release notes:**
 * 1. Update version in package.json (e.g., "1.0.0" -> "1.1.0")
 * 2. Add new entry to src/data/appUpdates.ts
 * 3. Popup will automatically show to users on next deploy
 *
 * **To test locally:**
 * 1. Clear localStorage: `localStorage.removeItem('thh_last_seen_version')`
 * 2. Refresh the page
 * 3. Or set a different version in package.json
 */
export function AppUpdatePopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [updateData, setUpdateData] = useState<AppUpdate | null>(null);

  useEffect(() => {
    const currentVersion = getVersionFromPackageJson();
    const lastSeenVersion = localStorage.getItem(VERSION_KEY);
    const latestUpdate = getLatestUpdate();

    // Show popup if:
    // 1. We have update data, AND
    // 2. (No version has been seen before OR current version is different from last seen)
    if (latestUpdate && (!lastSeenVersion || lastSeenVersion !== currentVersion)) {
      setUpdateData(latestUpdate);
      setIsOpen(true);
    }
  }, []);

  const handleDismiss = () => {
    const currentVersion = getVersionFromPackageJson();
    localStorage.setItem(VERSION_KEY, currentVersion);
    setIsOpen(false);
  };

  if (!updateData) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        handleDismiss();
      }
    }}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {updateData.title || `What's New in v${updateData.version}`}
          </DialogTitle>
          {updateData.description && (
            <DialogDescription>{updateData.description}</DialogDescription>
          )}
        </DialogHeader>

        <ReleaseNotes update={updateData} />

        <div className="flex justify-end mt-6 pt-4 border-t">
          <Button onClick={handleDismiss}>
            Got it
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
