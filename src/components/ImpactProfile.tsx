import { useState } from "react";
import { UserProfile, Level } from "@/types/platform";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ContributionGraph } from "@/components/ContributionGraph";
import {
  Award,
  CheckCircle2,
  ChevronRight,
  Pencil,
  Check,
  Linkedin,
  Twitter,
  Facebook,
  Globe,
  Mail,
  ExternalLink,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useProfile } from "@/hooks/useProfile";
import { toast } from "sonner";

interface ImpactProfileProps {
  user: UserProfile;
  levels?: Level[];
  compact?: boolean;
}

export function ImpactProfile({ user, levels = [], compact = false }: ImpactProfileProps) {
  const initials = getInitials(user.name);
  const currentLevel = levels.find((l) => l.id === user.currentLevel);
  const { profile, updateProfile, isUpdating } = useProfile();

  const [isEditingVision, setIsEditingVision] = useState(false);
  const [visionText, setVisionText] = useState("");
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioText, setBioText] = useState("");
  const [isEditingSocials, setIsEditingSocials] = useState(false);
  const [socialLinks, setSocialLinks] = useState({
    linkedin_url: "",
    twitter_url: "",
    facebook_url: "",
    website_url: "",
    email_contact: "",
  });

  // Sync data when profile loads
  const motivation = profile?.motivation || "";
  const bio = profile?.bio || "";
  const currentSocials = {
    linkedin_url: profile?.linkedin_url || "",
    twitter_url: profile?.twitter_url || "",
    facebook_url: profile?.facebook_url || "",
    website_url: profile?.website_url || "",
    email_contact: profile?.email_contact || "",
  };

  const handleEditVision = () => {
    setVisionText(motivation);
    setIsEditingVision(true);
  };

  const handleSaveVision = async () => {
    try {
      await updateProfile({ motivation: visionText });
      setIsEditingVision(false);
      toast.success("Vision & Calling updated");
    } catch (error) {
      toast.error("Failed to update. Please try again.");
    }
  };

  const handleCancelEdit = () => {
    setVisionText(motivation);
    setIsEditingVision(false);
  };

  const handleEditBio = () => {
    setBioText(bio);
    setIsEditingBio(true);
  };

  const handleSaveBio = async () => {
    try {
      await updateProfile({ bio: bioText });
      setIsEditingBio(false);
      toast.success("Bio updated");
    } catch (error) {
      toast.error("Failed to update. Please try again.");
    }
  };

  const handleCancelBioEdit = () => {
    setBioText(bio);
    setIsEditingBio(false);
  };

  const handleEditSocials = () => {
    setSocialLinks(currentSocials);
    setIsEditingSocials(true);
  };

  const handleSaveSocials = async () => {
    try {
      await updateProfile(socialLinks);
      setIsEditingSocials(false);
      toast.success("Social links updated");
    } catch (error) {
      toast.error("Failed to update. Please try again.");
    }
  };

  const handleCancelSocialsEdit = () => {
    setSocialLinks(currentSocials);
    setIsEditingSocials(false);
  };

  const handleSocialLinkChange = (field: string, value: string) => {
    setSocialLinks(prev => ({ ...prev, [field]: value }));
  };


  if (compact) {
    return (
      <div className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-gold/30 transition-colors">
        <Avatar className="w-12 h-12 shadow-gold">
          <AvatarImage
            src={profile?.avatar_url || user.avatar}
            alt={user.name || 'Profile'}
            className="object-cover"
          />
          <AvatarFallback className="gradient-gold text-white font-bold text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-semibold truncate">{user.name}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Level {user.currentLevel}</span>
            <span>•</span>
            <span>{user.executionTasksCompleted} tasks</span>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-gold">{user.totalPoints.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">points</p>
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 md:px-0">
      {/* Profile Header */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden">
        {/* Cover / Banner */}
        <div className="h-24 sm:h-32 bg-gradient-to-r from-foreground to-foreground/80" />

        {/* Profile Info */}
        <div className="px-4 sm:px-6 pb-4 sm:pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-16">
            {/* Avatar - Much Larger */}
            <Avatar className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl shadow-gold border-4 border-background">
              <AvatarImage
                src={profile?.avatar_url || user.avatar}
                alt={user.name || 'Profile'}
                className="object-cover"
              />
              <AvatarFallback className="gradient-gold text-4xl sm:text-5xl font-bold text-white rounded-2xl">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 pt-2 sm:pt-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="font-serif text-xl sm:text-2xl font-bold text-white">{user.name}</h1>
                <Badge variant="secondary" className="bg-gold/10 text-gold border-gold/20 text-xs">
                  Beta Cohort
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm sm:text-base">
                Level {user.currentLevel} Operator • {currentLevel?.name || "Getting Started"}
              </p>

              {/* Vision & Calling - inline */}
              <div className="mt-3 sm:mt-2">
                {isEditingVision ? (
                  <div className="space-y-2">
                    <Textarea
                      value={visionText}
                      onChange={(e) => setVisionText(e.target.value)}
                      placeholder="Share your vision and calling..."
                      className="min-h-[80px] text-sm resize-none"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={handleSaveVision}
                        disabled={isUpdating}
                        className="h-8 sm:h-7 text-xs"
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Save
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancelEdit}
                        disabled={isUpdating}
                        className="h-8 sm:h-7 text-xs"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <p className="text-xs sm:text-sm text-muted-foreground break-words">
                      <span className="font-medium">Vision Statement:</span>{" "}
                      {motivation ? (
                        <span className="text-foreground">{motivation}</span>
                      ) : (
                        <span className="italic">Not yet shared</span>
                      )}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleEditVision}
                      className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground flex-shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

  {/* Bio Section */}
      <div className="bg-card rounded-xl border border-border p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-base sm:text-lg font-bold">About</h2>
          {!isEditingBio && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEditBio}
              className="h-8 text-xs"
            >
              <Pencil className="w-3 h-3 mr-1.5" />
              Edit
            </Button>
          )}
        </div>

        {isEditingBio ? (
          <div className="space-y-3">
            <Textarea
              value={bioText}
              onChange={(e) => setBioText(e.target.value)}
              placeholder="Tell us about yourself... What drives you? What are you building? What's your story?"
              className="min-h-[120px] resize-none text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="gold"
                size="sm"
                onClick={handleSaveBio}
                disabled={isUpdating}
              >
                <Check className="w-3 h-3 mr-1.5" />
                Save
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancelBioEdit}
                disabled={isUpdating}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div>
            {bio ? (
              <p className="text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
                {bio}
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground italic">
                No bio yet. Click Edit to add your story.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Contribution Graph - Main Feature */}
      <ContributionGraph userId={user.id} />


      {/* 3-Column Layout */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Column 1: Quick Stats */}

        {/* Column 2: Earned Badges */}
        <div className="bg-card rounded-xl border border-border p-4 sm:p-6">
          <h2 className="font-serif text-base sm:text-lg font-bold mb-4 flex items-center gap-2">
            <Award className="w-4 sm:w-5 h-4 sm:h-5 text-gold" />
            Earned Badges
          </h2>
          <div className="space-y-3">
            {user.badges.length > 0 ? (
              user.badges.map((badge) => (
                <div key={badge.id} className="flex items-center gap-3 p-3 rounded-lg bg-gold/5 border border-gold/20">
                  <span className="text-2xl">{badge.icon}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{badge.name}</p>
                    <p className="text-xs text-muted-foreground">{badge.description}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-gold" />
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground py-4 text-center">Complete levels to earn badges</p>
            )}

            {/* Locked Badges Preview */}
            {user.badges.length < 9 && (
              <div className="pt-3 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2">Next to earn:</p>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-dashed border-border">
                  <span className="text-2xl opacity-30">🎯</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-muted-foreground">
                      Coming Soon
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Column 3: Social Links */}
        <div className="bg-card rounded-xl border border-border p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-base sm:text-lg font-bold">Connect</h2>
            {!isEditingSocials && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleEditSocials}
                className="h-8 text-xs"
              >
                <Pencil className="w-3 h-3 mr-1.5" />
                Edit
              </Button>
            )}
          </div>

          {isEditingSocials ? (
            <div className="space-y-3 sm:space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">LinkedIn URL</label>
                <Input
                  type="url"
                  value={socialLinks.linkedin_url}
                  onChange={(e) => handleSocialLinkChange('linkedin_url', e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Twitter/X URL</label>
                <Input
                  type="url"
                  value={socialLinks.twitter_url}
                  onChange={(e) => handleSocialLinkChange('twitter_url', e.target.value)}
                  placeholder="https://twitter.com/username"
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Facebook URL</label>
                <Input
                  type="url"
                  value={socialLinks.facebook_url}
                  onChange={(e) => handleSocialLinkChange('facebook_url', e.target.value)}
                  placeholder="https://facebook.com/username"
                  className="text-sm"
                />
              </div>
      
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Website URL</label>
                <Input
                  type="url"
                  value={socialLinks.website_url}
                  onChange={(e) => handleSocialLinkChange('website_url', e.target.value)}
                  placeholder="https://yourwebsite.com"
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground">Contact Email</label>
                <Input
                  type="email"
                  value={socialLinks.email_contact}
                  onChange={(e) => handleSocialLinkChange('email_contact', e.target.value)}
                  placeholder="your@email.com"
                  className="text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <Button
                  variant="gold"
                  size="sm"
                  onClick={handleSaveSocials}
                  disabled={isUpdating}
                >
                  <Check className="w-3 h-3 mr-1.5" />
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelSocialsEdit}
                  disabled={isUpdating}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {/* LinkedIn */}
              {currentSocials.linkedin_url ? (
                <a
                  href={currentSocials.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-gold/30 hover:bg-gold/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#0A66C2] flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Linkedin className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">LinkedIn</p>
                    <p className="text-xs text-muted-foreground truncate">Connect professionally</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border opacity-60">
                  <div className="w-10 h-10 rounded-lg bg-[#0A66C2]/20 flex items-center justify-center">
                    <Linkedin className="w-5 h-5 text-[#0A66C2]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">LinkedIn</p>
                    <p className="text-xs text-muted-foreground">Not connected yet</p>
                  </div>
                </div>
              )}

              {/* Twitter */}
              {currentSocials.twitter_url ? (
                <a
                  href={currentSocials.twitter_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-gold/30 hover:bg-gold/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Twitter className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Twitter / X</p>
                    <p className="text-xs text-muted-foreground truncate">Follow updates</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border opacity-60">
                  <div className="w-10 h-10 rounded-lg bg-black/20 flex items-center justify-center">
                    <Twitter className="w-5 h-5 text-black dark:text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Twitter / X</p>
                    <p className="text-xs text-muted-foreground">Not connected yet</p>
                  </div>
                </div>
              )}

              {/* Facebook */}
              {currentSocials.facebook_url ? (
                <a
                  href={currentSocials.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-gold/30 hover:bg-gold/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#1877F2] flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Facebook className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Facebook</p>
                    <p className="text-xs text-muted-foreground truncate">Follow updates</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border opacity-60">
                  <div className="w-10 h-10 rounded-lg bg-[#1877F2]/20 flex items-center justify-center">
                    <Facebook className="w-5 h-5 text-[#1877F2]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Facebook</p>
                    <p className="text-xs text-muted-foreground">Not connected yet</p>
                  </div>
                </div>
              )}

              {/* Website */}
              {currentSocials.website_url ? (
                <a
                  href={currentSocials.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-gold/30 hover:bg-gold/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg gradient-gold flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Website</p>
                    <p className="text-xs text-muted-foreground truncate">Visit portfolio</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border opacity-60">
                  <div className="w-10 h-10 rounded-lg bg-gold/20 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-gold" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Website</p>
                    <p className="text-xs text-muted-foreground">Not connected yet</p>
                  </div>
                </div>
              )}

              {/* Email */}
              {currentSocials.email_contact ? (
                <a
                  href={`mailto:${currentSocials.email_contact}`}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-gold/30 hover:bg-gold/5 transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-foreground group-hover:scale-110 transition-transform">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Email</p>
                    <p className="text-xs text-muted-foreground truncate">{currentSocials.email_contact}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
                </a>
              ) : (
                <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border opacity-60">
                  <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">Email</p>
                    <p className="text-xs text-muted-foreground">Not connected yet</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
