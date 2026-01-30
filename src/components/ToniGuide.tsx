import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X, Send, Square, MessageSquareText } from 'lucide-react';
import { cn, getFirstName, getInitials } from '@/lib/utils';
import { Level, UserProfile } from '@/types/platform';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
const toniAvatar = '/assets/ToniAI.png';

interface ToniGuideProps {
  currentLevel: Level | null;
  user: UserProfile;
  onboardingMotivation?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function ToniGuide({ currentLevel, user, onboardingMotivation }: ToniGuideProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [hasPulsed, setHasPulsed] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const nextTask = currentLevel?.executionTasks.find(t => !t.isCompleted);
  const nextLesson = currentLevel?.lessons.find(l => !l.isCompleted);

  // Load conversation from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('toni-conversation');
    if (saved) {
      try {
        const { messages: savedMessages, sessionId: savedSessionId } = JSON.parse(saved);
        if (savedMessages) setMessages(savedMessages);
        if (savedSessionId) setSessionId(savedSessionId);
      } catch {
        // Ignore failed conversation load
      }
    }
  }, []);

  // Save conversation to localStorage whenever it changes
  useEffect(() => {
    if (messages.length > 0 || sessionId) {
      localStorage.setItem('toni-conversation', JSON.stringify({ messages, sessionId }));
    }
  }, [messages, sessionId]);

  // Check if user might be stalled
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentLevel && !isOpen && messages.length === 0) {
        if (currentLevel.executionProgress < 100 && currentLevel.executionProgress > 0) {
          setShowNudge(true);
        }
      }
    }, 60000);

    return () => clearTimeout(timer);
  }, [currentLevel, isOpen, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getSuggestions = () => {
    const suggestions = [];

    if (nextTask) {
      suggestions.push({
        label: `Guidance on: ${nextTask.title.slice(0, 30)}...`,
        message: `Help me think through "${nextTask.title}". What should I consider?`
      });
    }
    if (nextLesson) {
      suggestions.push({
        label: "What should I focus on?",
        message: "What should I focus on right now to make real progress?"
      });
    }
    suggestions.push({
      label: "I'm feeling stuck",
      message: "I'm feeling stuck and not sure what to do next. Can you help me think through this?"
    });

    return suggestions.slice(0, 3);
  };

  const getContextForAI = () => {
    // Build comprehensive context including task and lesson details
    const allTasks = currentLevel?.executionTasks || [];
    const allLessons = currentLevel?.lessons || [];

    return {
      userName: getFirstName(user.name, 'Friend'),
      operatorStatus: user.operatorStatus || 'preparing',
      currentLevel: currentLevel?.id || 1,
      levelName: currentLevel?.name || 'Getting Started',
      learningProgress: currentLevel?.learningProgress || 0,
      executionProgress: currentLevel?.executionProgress || 0,
      nextTask: nextTask?.title,
      nextTaskDescription: nextTask?.description,
      nextLesson: nextLesson?.title,
      nextLessonDescription: nextLesson?.description,
      allTasks: allTasks.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description,
        completed: t.isCompleted
      })),
      allLessons: allLessons.map(l => ({
        id: l.id,
        title: l.title,
        description: l.description,
        completed: l.isCompleted
      })),
      motivation: onboardingMotivation,
      tasksCompleted: user.executionTasksCompleted,
      totalPoints: user.totalPoints,
    };
  };

  const handleSend = async (inputMessage?: string) => {
    const messageToSend = inputMessage || message;
    if (!messageToSend.trim() || isLoading) return;

    console.log('🤖 [Toni Debug] Starting message send:', messageToSend);

    const userMessage: Message = { role: 'user', content: messageToSend };
    setMessages(prev => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);
    setShowNudge(false);

    // Create abort controller for this request
    abortControllerRef.current = new AbortController();

    // Create a timeout for the request (30 seconds)
    const timeoutId = setTimeout(() => {
      if (abortControllerRef.current) {
        console.log('🤖 [Toni Debug] Request timeout after 30s');
        abortControllerRef.current.abort();
      }
    }, 30000);

    try {
      // CONTEXT DISABLED FOR FASTER RESPONSES
      // Uncomment the lines below to re-enable user context
      /*
      const context = getContextForAI();

      // Detect if user is asking about a specific task or lesson by ID (e.g., "2.1", "task 2.1", "lesson 1.2")
      const taskLessonMatch = messageToSend.match(/(?:task|lesson)?\s*(\d+\.\d+)/i);

      // Format context in a natural way for better AI understanding
      const contextParts = [];
      if (context.userName) contextParts.push(`The user's name is ${context.userName}.`);
      if (context.currentLevel) contextParts.push(`They are currently on Level ${context.currentLevel}: ${context.levelName}.`);

      // If user mentions a specific task/lesson ID, provide full details about it
      if (taskLessonMatch) {
        const requestedId = taskLessonMatch[1];
        const matchingTask = context.allTasks.find(t => t.id.includes(requestedId));
        const matchingLesson = context.allLessons.find(l => l.id.includes(requestedId));

        if (matchingTask) {
          contextParts.push(`The user is asking about Task ${matchingTask.id}: "${matchingTask.title}".`);
          contextParts.push(`Task description: "${matchingTask.description}".`);
          contextParts.push(`Task status: ${matchingTask.completed ? 'completed' : 'not yet completed'}.`);
        } else if (matchingLesson) {
          contextParts.push(`The user is asking about Lesson ${matchingLesson.id}: "${matchingLesson.title}".`);
          contextParts.push(`Lesson description: "${matchingLesson.description}".`);
          contextParts.push(`Lesson status: ${matchingLesson.completed ? 'completed' : 'not yet completed'}.`);
        }
      } else {
        // General context
        if (context.nextLesson) contextParts.push(`Their next lesson is: "${context.nextLesson}".`);
        if (context.nextTask) contextParts.push(`Their next task is: "${context.nextTask}".`);
      }

      if (context.learningProgress !== undefined) contextParts.push(`Learning progress: ${context.learningProgress}%.`);
      if (context.executionProgress !== undefined) contextParts.push(`Execution progress: ${context.executionProgress}%.`);
      if (context.motivation) contextParts.push(`Their motivation: "${context.motivation}".`);

      const contextualQuestion = messages.length === 0
        ? `${contextParts.join(' ')}\n\nUser question: ${messageToSend}`
        : messageToSend; // Don't resend context on follow-up messages in same session
      */

      // Send message directly without user context for faster responses
      const contextualQuestion = messageToSend;

      const requestPayload = {
        question: contextualQuestion,
        sessionId: sessionId || undefined,
        streaming: false, // Disable streaming - use JSON response
      };

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/flowise-chat`;

      console.log('🤖 [Toni Debug] Request payload:', requestPayload);
      console.log('🤖 [Toni Debug] Current sessionId:', sessionId);
      console.log('🤖 [Toni Debug] API URL:', apiUrl);
      console.log('🤖 [Toni Debug] Environment check:', {
        hasSupabaseUrl: !!import.meta.env.VITE_SUPABASE_URL,
        isDev: import.meta.env.DEV,
        mode: import.meta.env.MODE
      });

      if (!import.meta.env.VITE_SUPABASE_URL) {
        throw new Error('VITE_SUPABASE_URL is not configured');
      }

      const response = await fetch(apiUrl,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestPayload),
          signal: abortControllerRef.current.signal,
        }
      );

      console.log('🤖 [Toni Debug] Response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('🤖 [Toni Debug] Error response:', errorData);
        if (response.status === 429) {
          toast.error('Please wait a moment before asking again.');
        } else if (response.status === 402) {
          toast.error('Service temporarily unavailable.');
        } else {
          toast.error(errorData.error || 'Unable to get response.');
        }
        setIsLoading(false);
        return;
      }

      // Handle JSON response
      const data = await response.json();
      console.log('🤖 [Toni Debug] Full response data:', data);

      // Extract text from response
      const assistantContent = typeof data === 'string' ? data : (data.text || data.answer || data.response || JSON.stringify(data));
      console.log('🤖 [Toni Debug] Extracted content:', assistantContent);

      // Store sessionId if provided
      if (data.sessionId && !sessionId) {
        console.log('🤖 [Toni Debug] Storing new sessionId:', data.sessionId);
        setSessionId(data.sessionId);
      }

      // Add assistant message
      setMessages(prev => [...prev, { role: 'assistant', content: assistantContent }]);

    } catch (error) {
      // Don't show error if request was aborted (user cleared chat)
      if (error instanceof Error && error.name === 'AbortError') {
        console.log('🤖 [Toni Debug] Request aborted (timeout or user action)');
        toast.error('Request timed out. Please try again.');
        return;
      }
      console.error('🤖 [Toni Debug] Error:', error);

      // More specific error message
      if (error instanceof TypeError && error.message.includes('fetch')) {
        toast.error('Network error. Check your connection.');
      } else {
        toast.error('Unable to connect. Please try again.');
      }
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
      console.log('🤖 [Toni Debug] Request complete');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const stopGenerating = () => {
    // Abort the current request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
    toast.info('Response stopped');
  };

  const clearConversation = () => {
    // Abort any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setMessages([]);
    setSessionId(null);
    setIsLoading(false);
    localStorage.removeItem('toni-conversation');
  };

  const openPanel = () => {
    setIsOpen(true);
    setShowNudge(false);
  };

  return (
    <>
      {/* Toni AI Trigger - Simple, discoverable, calm */}
      <TooltipProvider delayDuration={0}>
        <AnimatePresence>
          {!isOpen && (
            <Tooltip>
              <TooltipTrigger asChild>
                <motion.button
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  onClick={openPanel}
                  className={cn(
                    "fixed bottom-6 right-6 md:bottom-8 md:right-8 z-50",
                    "w-14 h-14 md:w-16 md:h-16 rounded-full overflow-hidden",
                    "bg-foreground shadow-lg hover:shadow-xl",
                    "transition-all duration-200 ease-out",
                    "focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2"
                  )}
                  whileHover={{ scale: 1.02 }}
                  aria-label="Ask Toni AI"
                >
                  <img
                    src={toniAvatar}
                    alt="Toni AI"
                    className="w-full h-full object-cover object-top"
                  />
                  {/* Discovery pulse - only on mount, 3 times */}
                  {!hasPulsed && (
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-gold pointer-events-none"
                      initial={{ scale: 1, opacity: 0.8 }}
                      animate={{ scale: 1.4, opacity: 0 }}
                      transition={{
                        duration: 1.5,
                        repeat: 2,
                        ease: "easeOut"
                      }}
                      onAnimationComplete={() => setHasPulsed(true)}
                    />
                  )}
                </motion.button>
              </TooltipTrigger>
              <TooltipContent side="left" className="bg-foreground text-background border-border">
                <p className="font-medium">Chat with Toni AI</p>
                <p className="text-xs text-muted-foreground">Get guidance on your journey</p>
              </TooltipContent>
            </Tooltip>
          )}
        </AnimatePresence>
      </TooltipProvider>

      {/* Nudge Indicator */}
      <AnimatePresence>
        {showNudge && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 md:bottom-28 md:right-8 max-w-[180px] p-3 rounded-lg bg-card border border-border shadow-lg z-50"
          >
            <button
              onClick={() => setShowNudge(false)}
              className="absolute -top-2 -right-2 p-1 bg-background border border-border rounded-full hover:bg-muted transition-colors"
              aria-label="Dismiss"
            >
              <X className="w-3 h-3" />
            </button>
            <p className="text-xs text-muted-foreground mb-2">
              Need help with your next step?
            </p>
            <button
              onClick={openPanel}
              className="text-xs font-medium text-foreground hover:text-gold transition-colors"
            >
              Ask Toni
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panel Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/40 z-50"
              onClick={() => setIsOpen(false)}
            />

            {/* Side Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="fixed top-0 right-0 bottom-0 w-full md:w-[480px] bg-background z-50 flex flex-col shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-muted">
                    <img src={toniAvatar} alt="Toni AI" className="w-full h-full object-cover object-top" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">Toni AI</h2>
                    <p className="text-xs text-muted-foreground">Your operator guide</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {messages.length > 0 && (
                    <button
                      onClick={clearConversation}
                      className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="w-8 h-8 rounded-full hover:bg-muted flex items-center justify-center transition-colors"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto px-4 py-6">
                {messages.length === 0 ? (
                  /* Initial State */
                  <div className="flex flex-col items-center text-center max-w-sm mx-auto mt-12">
                    <div className="w-24 h-24 mb-6 rounded-full overflow-hidden bg-muted">
                      <img
                        src={toniAvatar}
                        alt="Toni AI"
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      How can I help?
                    </h3>

                    <p className="text-sm text-muted-foreground mb-8">
                      Ask me anything about your transitional housing journey
                    </p>

                    {/* Quick Suggestions */}
                    <div className="w-full space-y-2">
                      {getSuggestions().map((suggestion, i) => (
                        <button
                          key={i}
                          onClick={() => handleSend(suggestion.message)}
                          disabled={isLoading}
                          className="w-full px-4 py-2.5 rounded-lg text-sm text-left bg-muted hover:bg-muted/80 text-foreground transition-colors disabled:opacity-50"
                        >
                          {suggestion.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Conversation */
                  <div className="space-y-4">
                    {messages.map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className={cn("flex gap-3", msg.role === 'user' && "flex-row-reverse")}
                      >
                        {msg.role === 'assistant' ? (
                          <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-muted">
                            <img src={toniAvatar} alt="Toni AI" className="w-full h-full object-cover object-top" />
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gold text-white flex items-center justify-center flex-shrink-0 text-xs font-semibold">
                            {getInitials(user.name)}
                          </div>
                        )}
                        <div className={cn(
                          "flex-1 px-3 py-2.5 rounded-lg text-sm leading-relaxed",
                          msg.role === 'assistant'
                            ? "bg-muted text-foreground"
                            : "bg-gold/10 text-foreground"
                        )}>
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </motion.div>
                    ))}

                    {isLoading && messages[messages.length - 1]?.role === 'user' && (
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-muted">
                          <img src={toniAvatar} alt="Toni AI" className="w-full h-full object-cover object-top" />
                        </div>
                        <div className="flex-1 px-3 py-2.5 rounded-lg bg-muted">
                          <div className="flex items-center gap-1">
                            <motion.div
                              className="w-2 h-2 bg-muted-foreground/40 rounded-full"
                              animate={{ opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                            />
                            <motion.div
                              className="w-2 h-2 bg-muted-foreground/40 rounded-full"
                              animate={{ opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 1, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                            />
                            <motion.div
                              className="w-2 h-2 bg-muted-foreground/40 rounded-full"
                              animate={{ opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 1, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Input Area */}
              <div className="px-4 pb-4 border-t border-border pt-4">
                <div className="relative">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message..."
                    disabled={isLoading}
                    className="w-full h-12 pl-4 pr-12 rounded-lg bg-muted text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-gold disabled:opacity-50 transition-shadow"
                  />

                  {/* Send/Stop Button */}
                  {isLoading ? (
                    <button
                      onClick={stopGenerating}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-destructive hover:bg-destructive/90 flex items-center justify-center transition-colors"
                      aria-label="Stop"
                    >
                      <Square className="w-3.5 h-3.5 text-destructive-foreground fill-destructive-foreground" />
                    </button>
                  ) : message.trim() ? (
                    <button
                      onClick={() => handleSend()}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-gold hover:bg-gold/90 flex items-center justify-center transition-colors"
                      aria-label="Send"
                    >
                      <Send className="w-3.5 h-3.5 text-white" />
                    </button>
                  ) : null}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
