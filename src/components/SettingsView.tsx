import { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useProfile } from '@/hooks/useProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  Mail,
  Lock,
  Camera,
  User,
  Settings2,
  Loader2,
  CheckCircle,
  Briefcase,
  Gauge,
  Bell,
  Map
} from 'lucide-react';
import { useTutorial } from '@/hooks/useTutorial';

interface SettingsViewProps {
  onReconfigure?: () => void;
}

export function SettingsView({ onReconfigure }: SettingsViewProps) {
  const { user, resetPassword, updateEmail } = useAuth();
  const { profile, isLoading, updateProfile, isUpdating, uploadAvatar } = useProfile();
  const { startTutorial } = useTutorial();

  const [newEmail, setNewEmail] = useState('');
  const [editingName, setEditingName] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [isChangingEmail, setIsChangingEmail] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSavingName, setIsSavingName] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRetakeTour = () => {
    // Clear completion flag from localStorage
    localStorage.removeItem('thh_tutorial_completed');
    // Start tutorial
    startTutorial();
    // Show feedback
    toast.success('Starting platform tour');
  };

  const handleNameSave = async () => {
    if (!editingName.trim()) {
      toast.error('Please enter a name');
      return;
    }
    
    setIsSavingName(true);
    try {
      await updateProfile({ full_name: editingName.trim() });
      toast.success('Name updated successfully');
      setIsEditingName(false);
    } catch (err) {
      toast.error('Failed to update name');
    } finally {
      setIsSavingName(false);
    }
  };

  const startEditingName = () => {
    setEditingName(profile?.full_name || '');
    setIsEditingName(true);
  };

  const handleEmailChange = async () => {
    if (!newEmail) {
      toast.error('Please enter a new email address');
      return;
    }
    
    setIsChangingEmail(true);
    try {
      const { error } = await updateEmail(newEmail);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Verification email sent to both addresses. Please confirm to complete the change.');
        setNewEmail('');
      }
    } catch (err) {
      toast.error('Failed to update email');
    } finally {
      setIsChangingEmail(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    
    setIsResettingPassword(true);
    try {
      const { error } = await resetPassword(user.email);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success('Password reset email sent. Check your inbox.');
      }
    } catch (err) {
      toast.error('Failed to send reset email');
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }
    
    setIsUploadingAvatar(true);
    try {
      await uploadAvatar(file);
      toast.success('Profile picture updated');
    } catch (err) {
      toast.error('Failed to upload image');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleNotificationsToggle = async (enabled: boolean) => {
    try {
      await updateProfile({ notifications_enabled: enabled });
      toast.success(enabled ? 'Notifications enabled' : 'Notifications disabled');
    } catch (err) {
      toast.error('Failed to update notification settings');
    }
  };

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return 'U';
  };

  const formatSettingValue = (value: string | null | undefined, type?: 'operator_status' | 'experience_level' | 'pace_commitment') => {
    if (!value) return 'Not set';

    // Map database values to user-friendly labels
    const labelMappings: Record<string, Record<string, string>> = {
      operator_status: {
        'preparing': 'Preparing to launch',
        'operating': 'Already operating',
      },
      experience_level: {
        'beginner': 'Just getting started',
        'some': 'Some experience',
        'experienced': 'Experienced but want structure',
      },
      pace_commitment: {
        'casual': 'Casual',
        'regular': 'Regular',
        'intensive': 'Intensive',
      },
    };

    if (type && labelMappings[type]?.[value]) {
      return labelMappings[type][value];
    }

    // Fallback to capitalization if no mapping found
    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-8 px-4 md:px-0">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">Settings</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Profile Picture */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Camera className="w-4 sm:w-5 h-4 sm:h-5" />
            Profile Picture
          </CardTitle>
          <CardDescription className="text-sm">
            Upload a photo to personalize your profile
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
            <Avatar className="w-20 h-20">
              <AvatarImage src={profile?.avatar_url || undefined} alt="Profile" />
              <AvatarFallback className="text-xl bg-gold/20 text-gold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-2 text-center sm:text-left">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploadingAvatar}
                className="text-sm w-full sm:w-auto"
              >
                {isUploadingAvatar ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Upload New Photo'
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                JPG, PNG or GIF. Max 5MB.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Display Name */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <User className="w-4 sm:w-5 h-4 sm:h-5" />
            Display Name
          </CardTitle>
          <CardDescription className="text-sm">
            Your name displayed throughout the platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditingName ? (
            <div className="space-y-2">
              <Label htmlFor="display-name" className="text-sm">Name</Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  id="display-name"
                  type="text"
                  placeholder="Enter your name"
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="text-sm"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleNameSave}
                    disabled={isSavingName || !editingName.trim()}
                    className="flex-1 sm:flex-none text-sm"
                  >
                    {isSavingName ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Save'
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsEditingName(false)}
                    disabled={isSavingName}
                    className="flex-1 sm:flex-none text-sm"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg flex-1 min-w-0">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                <span className="truncate text-sm">{profile?.full_name || 'Not set'}</span>
              </div>
              <Button
                variant="outline"
                onClick={startEditingName}
                className="text-sm"
              >
                Edit
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Account Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Mail className="w-4 sm:w-5 h-4 sm:h-5" />
            Email Address
          </CardTitle>
          <CardDescription className="text-sm">
            Change your account email address
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-muted-foreground text-sm">Current Email</Label>
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg min-w-0">
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span className="truncate text-sm">{user?.email}</span>
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="new-email" className="text-sm">New Email Address</Label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                id="new-email"
                type="email"
                placeholder="Enter new email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="text-sm"
              />
              <Button
                onClick={handleEmailChange}
                disabled={isChangingEmail || !newEmail}
                className="text-sm"
              >
                {isChangingEmail ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Update'
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Lock className="w-4 sm:w-5 h-4 sm:h-5" />
            Password
          </CardTitle>
          <CardDescription className="text-sm">
            Reset your password via email
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={handlePasswordReset}
            disabled={isResettingPassword}
            className="text-sm w-full sm:w-auto"
          >
            {isResettingPassword ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              'Send Password Reset Email'
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Profile Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Settings2 className="w-4 sm:w-5 h-4 sm:h-5" />
            Profile Configuration
          </CardTitle>
          <CardDescription className="text-sm">
            Your current learning preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:gap-4">
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <Briefcase className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-xs sm:text-sm truncate">Operator Status</span>
              </div>
              <span className="text-xs sm:text-sm font-medium text-right">
                {formatSettingValue(profile?.operator_status, 'operator_status')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-xs sm:text-sm truncate">Experience Level</span>
              </div>
              <span className="text-xs sm:text-sm font-medium text-right">
                {formatSettingValue(profile?.experience_level, 'experience_level')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <Gauge className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-xs sm:text-sm truncate">Pace Commitment</span>
              </div>
              <span className="text-xs sm:text-sm font-medium text-right">
                {formatSettingValue(profile?.pace_commitment, 'pace_commitment')}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg gap-3">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <Bell className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-xs sm:text-sm">Notifications</span>
              </div>
              <Switch
                checked={profile?.notifications_enabled ?? true}
                onCheckedChange={handleNotificationsToggle}
                disabled={isUpdating}
              />
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full text-sm"
              onClick={handleRetakeTour}
            >
              <Map className="w-4 h-4 mr-2" />
              Retake Platform Tour
            </Button>
            <Button
              variant="outline"
              className="w-full text-sm"
              onClick={onReconfigure}
            >
              Reconfigure Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
