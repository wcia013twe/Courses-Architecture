import { useState } from 'react';
import { z } from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Send, Loader2, MessageSquare, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';

const messageSchema = z.object({
  subject: z.string().trim().min(1, 'Please enter a subject').max(200, 'Subject is too long'),
  message: z.string().trim().min(10, 'Please provide more details (at least 10 characters)').max(2000, 'Message is too long'),
});

interface HelpSupportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userName?: string;
  userEmail?: string;
}

export function HelpSupportDialog({ open, onOpenChange, userName, userEmail }: HelpSupportDialogProps) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errors, setErrors] = useState<{ subject?: string; message?: string }>({});

  const handleSend = async () => {
    setErrors({});
    
    const result = messageSchema.safeParse({ subject, message });
    if (!result.success) {
      const fieldErrors: { subject?: string; message?: string } = {};
      result.error.errors.forEach((err) => {
        if (err.path[0] === 'subject') fieldErrors.subject = err.message;
        if (err.path[0] === 'message') fieldErrors.message = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSending(true);
    
    try {
      // Create mailto link with pre-filled content
      const emailBody = `${message}\n\n---\nSent from: ${userName || 'Platform User'}\nEmail: ${userEmail || 'Not provided'}`;
      const mailtoLink = `mailto:info@bsovereigngroup.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`;
      
      window.open(mailtoLink, '_blank');
      
      toast.success('Email client opened! Send your message to complete.');
      setSubject('');
      setMessage('');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to open email client');
    } finally {
      setIsSending(false);
    }
  };

  const feedbackPrompts = [
    'What features would help you most?',
    'How can we improve your learning experience?',
    'Share ideas for the community',
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-gold" />
            Help & Support
          </DialogTitle>
          <DialogDescription>
            Have a question or feedback? We'd love to hear from you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Feedback Encouragement */}
          <div className="p-3 rounded-lg bg-gold/10 border border-gold/20">
            <div className="flex items-start gap-2">
              <Lightbulb className="w-4 h-4 text-gold mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-gold">Your feedback shapes this platform!</p>
                <p className="text-xs text-muted-foreground mt-1">
                  We're building this together. Share your thoughts, ideas, or report any issues.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-2">
            {feedbackPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setSubject(prompt)}
                className="text-xs px-2.5 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              placeholder="What's this about?"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
            />
            {errors.subject && (
              <p className="text-xs text-destructive">{errors.subject}</p>
            )}
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Tell us more... We read every message!"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              maxLength={2000}
              className="resize-none"
            />
            {errors.message && (
              <p className="text-xs text-destructive">{errors.message}</p>
            )}
            <p className="text-xs text-muted-foreground text-right">
              {message.length}/2000
            </p>
          </div>

          {/* Send Button */}
          <Button
            onClick={handleSend}
            disabled={isSending}
            className="w-full"
            variant="gold"
          >
            {isSending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Opening Email...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send to Support
              </>
            )}
          </Button>

          {/* <p className="text-xs text-center text-muted-foreground">
            This will open your email client to send the message
          </p> */}
        </div>
      </DialogContent>
    </Dialog>
  );
}
