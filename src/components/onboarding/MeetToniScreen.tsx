import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
const toniAvatar = '/assets/ToniAI.png';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

interface MeetToniScreenProps {
  onContinue: () => void;
  onPrevious?: () => void;
}

interface Message {
  id: number;
  text: string;
  emphasize?: { word: string; className?: string }[];
}

const MESSAGES: Message[] = [
  {
    id: 1,
    text: "Toni: AI-powered operational support."
  },
  {
    id: 2,
    text: "I break projects into concrete steps, identify blockers, and define what to build next."
  },
  {
    id: 3,
    text: "Use me when you need to decide, implement, or unblock progress—without losing context."
  }
];

const TYPING_DURATION = 600; // 0.6s
const MESSAGE_PAUSE = 400; // 0.4s between messages

const SUGGESTED_MESSAGES = [
  "What kind of support do you provide?",
  "How can you help me?",
  "Tell me more"
];

const TONI_RESPONSE = {
  text: "I help you move projects forward. I clarify decisions, decompose work into executable steps, surface risks, and keep track of what matters so you don’t stall or overbuild.",
  emphasize: []
};

const TypingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8, x: -10 }}
    animate={{ opacity: 1, scale: 1, x: 0 }}
    exit={{ opacity: 0, scale: 0.8, x: -10 }}
    className="flex items-start gap-2 mb-4"
  >
    {/* Small avatar for typing indicator */}
    <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-1">
      <img
        src={toniAvatar}
        alt="Toni"
        className="w-full h-full object-cover object-center scale-150"
      />
    </div>

    {/* Typing bubble */}
    <div className="bg-muted/80 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-3 max-w-[200px]">
      <div className="flex items-center gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-muted-foreground/60"
            animate={{
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              delay: i * 0.2,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>
    </div>
  </motion.div>
);

const MeetToniScreen = ({ onContinue, onPrevious }: MeetToniScreenProps) => {
  const [visibleMessages, setVisibleMessages] = useState<number[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userMessage, setUserMessage] = useState<string | null>(null);
  const [showToniResponse, setShowToniResponse] = useState(false);
  const [showContinue, setShowContinue] = useState(false);
  const messageRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    let currentIndex = 0;
    const timeoutIds: NodeJS.Timeout[] = [];

    const revealNextMessage = () => {
      if (currentIndex >= MESSAGES.length) {
        // All messages revealed, show suggested messages
        const finalTimeout = setTimeout(() => setShowSuggestions(true), 500);
        timeoutIds.push(finalTimeout);
        return;
      }

      // Show typing indicator
      setIsTyping(true);

      // After typing duration, reveal message
      const typingTimeout = setTimeout(() => {
        setIsTyping(false);
        const messageId = MESSAGES[currentIndex].id;
        setVisibleMessages((prev) => [...prev, messageId]);

        // Auto-scroll to the new message
        const scrollTimeout = setTimeout(() => {
          if (messagesContainerRef.current) {
            try {
              // Scroll container to bottom
              messagesContainerRef.current.scrollTo({
                top: messagesContainerRef.current.scrollHeight,
                behavior: shouldReduceMotion ? 'auto' : 'smooth'
              });
            } catch {
              // Silently fail if scroll doesn't work
            }
          }
        }, 100);
        timeoutIds.push(scrollTimeout);

        currentIndex++;

        // Schedule next message
        const nextTimeout = setTimeout(revealNextMessage, MESSAGE_PAUSE);
        timeoutIds.push(nextTimeout);
      }, TYPING_DURATION);
      timeoutIds.push(typingTimeout);
    };

    // Start the sequence
    revealNextMessage();

    return () => {
      // Clear all timeouts on cleanup
      timeoutIds.forEach(id => clearTimeout(id));
    };
  }, [shouldReduceMotion]);

  const handleUserMessageSelect = (message: string) => {
    // Hide suggestions and show user message
    setShowSuggestions(false);
    setUserMessage(message);

    // Auto-scroll after user message appears
    setTimeout(() => {
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTo({
          top: messagesContainerRef.current.scrollHeight,
          behavior: shouldReduceMotion ? 'auto' : 'smooth'
        });
      }
    }, 100);

    // After a brief pause, show typing indicator and then Toni's response
    setTimeout(() => {
      setIsTyping(true);

      setTimeout(() => {
        setIsTyping(false);
        setShowToniResponse(true);

        // Scroll to Toni's response
        setTimeout(() => {
          if (messagesContainerRef.current) {
            messagesContainerRef.current.scrollTo({
              top: messagesContainerRef.current.scrollHeight,
              behavior: shouldReduceMotion ? 'auto' : 'smooth'
            });
          }
        }, 100);

        // Show continue button after response
        setTimeout(() => {
          setShowContinue(true);
        }, 800);
      }, TYPING_DURATION);
    }, 400);
  };

  const renderMessageText = (message: Message) => {
    if (!message.emphasize || message.emphasize.length === 0) {
      return message.text;
    }

    let result = message.text;
    message.emphasize.forEach(({ word, className = 'text-foreground font-semibold' }) => {
      result = result.replace(
        word,
        `<span class="${className}">${word}</span>`
      );
    });

    return <span dangerouslySetInnerHTML={{ __html: result }} />;
  };

  const renderResponseText = (text: string, emphasize?: { word: string; className?: string }[]) => {
    if (!emphasize || emphasize.length === 0) {
      return text;
    }

    let result = text;
    emphasize.forEach(({ word, className = 'text-foreground font-semibold' }) => {
      result = result.replace(
        word,
        `<span class="${className}">${word}</span>`
      );
    });

    return <span dangerouslySetInnerHTML={{ __html: result }} />;
  };

  return (
    <div className="flex flex-col min-h-[600px] max-h-[80vh] max-w-3xl mx-auto border border-border/30 rounded-2xl overflow-hidden bg-background shadow-xl">
      {/* Chat Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3 p-4 border-b border-border/50 bg-card/30 backdrop-blur-sm flex-shrink-0"
      >
        <div className="w-12 h-12 rounded-full overflow-hidden shadow-lg ring-2 ring-primary/20">
          <img
            src={toniAvatar}
            alt="Toni"
            className="w-full h-full object-cover object-center scale-150"
          />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">Toni</h2>
          <p className="text-sm text-muted-foreground">Your AI Operator</p>
        </div>
      </motion.div>

      {/* Messages Container - Chat Thread */}
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {MESSAGES.map((message, index) => {
          const isVisible = visibleMessages.includes(message.id);
          const isFirstMessage = index === 0;

          return (
            <div key={message.id}>
              {isVisible && (
                <motion.div
                  ref={(el) => (messageRefs.current[message.id] = el)}
                  initial={{ opacity: 0, scale: 0.95, x: -20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.4,
                    type: 'spring',
                    stiffness: 300,
                    damping: 25,
                  }}
                  className="flex items-start gap-2"
                >
                  {/* Avatar for each message */}
                  <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-1">
                    <img
                      src={toniAvatar}
                      alt="Toni"
                      className="w-full h-full object-cover object-center scale-150"
                    />
                  </div>

                  {/* Message bubble - iMessage style */}
                  <div className="flex flex-col gap-1 flex-1 max-w-[85%]">
                    <div className={`
                      bg-muted/80 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-3
                      ${isFirstMessage ? 'shadow-lg border border-border/30' : 'shadow-md'}
                    `}>
                      <p className={`
                        ${isFirstMessage ? 'text-xl md:text-2xl font-semibold text-foreground' : 'text-base md:text-lg text-foreground/90'}
                        leading-relaxed
                      `}>
                        {renderMessageText(message)}
                      </p>
                    </div>
                    {/* Timestamp - only for first message */}
                    {isFirstMessage && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-xs text-muted-foreground px-2"
                      >
                        Just now
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          );
        })}

        {/* Typing Indicator */}
        <AnimatePresence>
          {isTyping && <TypingIndicator />}
        </AnimatePresence>

        {/* User Message - Right Aligned */}
        <AnimatePresence>
          {userMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 25 }}
              className="flex justify-end"
            >
              <div className="bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-3 max-w-[85%] shadow-md">
                <p className="text-base md:text-lg leading-relaxed">
                  {userMessage}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toni's Response */}
        <AnimatePresence>
          {showToniResponse && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, x: -20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.4, type: 'spring', stiffness: 300, damping: 25 }}
              className="flex items-start gap-2"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 mt-1">
                <img
                  src={toniAvatar}
                  alt="Toni"
                  className="w-full h-full object-cover object-center scale-150"
                />
              </div>

              <div className="bg-muted/80 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%] shadow-md">
                <p className="text-base md:text-lg text-foreground/90 leading-relaxed">
                  {renderResponseText(TONI_RESPONSE.text, TONI_RESPONSE.emphasize)}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Helper text - appears after conversation */}
        <AnimatePresence>
          {showContinue && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="flex justify-center pt-4"
            >
              <div className="bg-card/40 backdrop-blur-sm border border-border/40 rounded-xl px-4 py-3 max-w-md">
                <p className="text-sm text-center text-muted-foreground">
                  Access Toni from the AI icon in the navigation.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Suggested Messages - appears after initial sequence */}
      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, type: 'spring', stiffness: 200, damping: 20 }}
            className="flex-shrink-0 p-4 bg-gradient-to-t from-background via-background to-transparent"
          >
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTED_MESSAGES.map((msg) => (
                <motion.button
                  key={msg}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleUserMessageSelect(msg)}
                  className="bg-card border border-border/60 hover:border-primary/60 rounded-full px-5 py-2.5 text-sm md:text-base text-foreground transition-colors shadow-md hover:shadow-lg"
                >
                  {msg}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation buttons - appear after full conversation */}
      <AnimatePresence>
        {showContinue && (
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              type: 'spring',
              stiffness: 200,
              damping: 25,
              delay: 0.2
            }}
            className="flex-shrink-0 p-4 bg-gradient-to-t from-background via-background to-transparent"
          >
            <div className="max-w-2xl mx-auto space-y-3">
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onContinue}
                className="w-full flex items-center justify-center gap-3 bg-primary text-primary-foreground border border-primary/60 rounded-full px-6 py-4 text-lg font-semibold shadow-2xl hover:shadow-primary/50 transition-shadow"
              >
                Continue
              </motion.button>

              {onPrevious && (
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={onPrevious}
                  className="w-full py-4 text-muted-foreground hover:text-foreground"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MeetToniScreen;
