import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, X, ChevronLeft, User, Loader2 } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { toast } from 'sonner';

interface ProfileImageScreenProps {
  motivation: string;
  onMotivationChange: (value: string) => void;
  onContinue: () => void;
  onPrevious?: () => void;
}

const ProfileImageScreen = ({ motivation, onMotivationChange, onContinue, onPrevious }: ProfileImageScreenProps) => {
  const { profile, uploadAvatar } = useProfile();
  const [selectedImage, setSelectedImage] = useState<string | null>(profile?.avatar_url || null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const charCount = motivation.trim().length;
  const isValid = charCount >= 15;
  const progress = Math.min((charCount / 15) * 100, 100);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Select an image file (JPG, PNG, etc.)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result as string);
      setSelectedFile(file);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleContinue = async () => {
    // Validate motivation text
    if (!isValid) {
      toast.error('Write at least 15 characters to continue');
      return;
    }

    // If user selected a new image, upload it first
    if (selectedFile) {
      setIsUploading(true);
      try {
        await uploadAvatar(selectedFile);
        toast.success('Profile image uploaded');
      } catch {
        toast.error('Failed to upload image. Continuing anyway.');
      } finally {
        setIsUploading(false);
      }
    }

    onContinue();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-center space-y-8 max-w-2xl mx-auto"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="space-y-4"
      >
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold text-foreground leading-tight">
          Profile Image
        </h2>
        <p className="text-muted-foreground text-base md:text-lg">
          This helps build community recognition. You can skip this and add it later.
        </p>
      </motion.div>

      {/* Image Upload Area */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="relative">
          {/* Avatar Preview */}
          <div className="w-48 h-48 mx-auto mb-6 relative group">
            <div className="w-full h-full rounded-full overflow-hidden bg-charcoal/50 border-4 border-gold/20 group-hover:border-gold/40 transition-all duration-300 shadow-xl">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt="Profile preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-20 h-20 text-muted-foreground/40" />
                </div>
              )}
            </div>

            {/* Remove button - shows when image is selected */}
            <AnimatePresence>
              {selectedImage && (
                <motion.button
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={handleRemoveImage}
                  className="absolute -top-2 -right-2 w-10 h-10 rounded-full bg-destructive text-white flex items-center justify-center shadow-lg hover:bg-destructive/90 transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Camera overlay - shows on hover */}
            <motion.div
              className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
              onClick={handleUploadClick}
            >
              <Camera className="w-12 h-12 text-white" />
            </motion.div>
          </div>

          {/* Upload Button */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          <Button
            variant="outline"
            size="lg"
            onClick={handleUploadClick}
            className="w-full h-14 border-2 border-gold/30 hover:border-gold/60 hover:bg-gold/10 transition-all duration-300"
          >
            <Upload className="w-5 h-5 mr-2" />
            {selectedImage ? 'Change Image' : 'Upload Image'}
          </Button>

          <p className="text-sm text-muted-foreground mt-3">
            Supported formats: JPG, PNG, GIF (max 5MB)
          </p>
        </div>
      </motion.div>

      {/* Motivation Section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="w-full max-w-2xl space-y-4"
      >
        <div className="text-left space-y-2">
          <h3 className="text-xl md:text-2xl font-display font-semibold text-foreground">
            What brought you here?
          </h3>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            This doesn't need to be clear yet. Curiosity, frustration, or a half-formed idea are all valid.
          </p>
          <p className="text-sm text-muted-foreground/80 leading-relaxed">
            This helps Toni AI support you and can appear in your About Me so other operators understand your stage and vision.
          </p>
        </div>

        <div className="relative">
          <Textarea
            value={motivation}
            onChange={(e) => onMotivationChange(e.target.value)}
            placeholder="I'm exploring this because…"
            className={`min-h-[160px] text-base md:text-lg p-6 bg-charcoal/50 backdrop-blur-sm border-2 focus:border-gold resize-none transition-all duration-300 ${
              charCount > 0 && !isValid
                ? 'border-destructive focus:border-destructive'
                : charCount > 0 && isValid
                ? 'border-gold/40'
                : 'border-gold/20'
            }`}
          />

          {/* Progress indicator */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted/20 rounded-b-lg overflow-hidden">
            <motion.div
              className={`h-full transition-colors duration-300 ${
                isValid ? 'bg-gold' : 'bg-gold/40'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="flex justify-between items-start gap-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xs md:text-sm text-muted-foreground/70 text-left"
          >
            Shows as <span className="text-foreground font-medium">Current Focus</span> in your profile
          </motion.p>

          <span
            className={`text-sm font-medium whitespace-nowrap transition-colors duration-300 ${
              isValid ? 'text-gold' : charCount > 0 ? 'text-destructive' : 'text-muted-foreground'
            }`}
          >
            {charCount}/15
          </span>
        </div>

        <AnimatePresence mode="wait">
          {charCount > 0 && !isValid && (
            <motion.p
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.2 }}
              className="text-sm text-destructive text-left overflow-hidden"
            >
              Write at least 15 characters to continue
            </motion.p>
          )}
          {isValid && (
            <motion.p
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.2 }}
              className="text-sm text-gold text-left overflow-hidden"
            >
              Ready to continue
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Navigation buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="w-full max-w-md space-y-3"
      >
        <Button
          variant="gold"
          size="xl"
          onClick={handleContinue}
          disabled={isUploading || !isValid}
          className="w-full h-16 text-xl relative overflow-hidden group"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Uploading...
            </>
          ) : (
            'Continue'
          )}
        </Button>

        {onPrevious && (
          <Button
            variant="ghost"
            size="xl"
            onClick={onPrevious}
            disabled={isUploading}
            className="w-full h-16 text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
        )}
      </motion.div>
    </motion.div>
  );
};

export default ProfileImageScreen;
