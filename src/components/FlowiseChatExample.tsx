import { useState } from 'react';
import { useFlowiseChat } from '@/hooks/useFlowiseChat';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Example component demonstrating Flowise chat integration
 *
 * This component shows how to:
 * - Send messages to Flowise via Supabase Edge Function
 * - Maintain conversation history with sessionId
 * - Handle loading states and errors
 */
export function FlowiseChatExample() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { sendMessage, isLoading, error } = useFlowiseChat();

  const handleSend = async () => {
    if (!input.trim()) return;

    // Add user message to UI
    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    // Send to Flowise
    const response = await sendMessage(input, {
      sessionId: sessionId || undefined,
      // Optional: specify a chatflow ID
      // chatflowId: 'your-chatflow-id'
    });

    if (response) {
      // Store session ID for conversation continuity
      if (response.sessionId && !sessionId) {
        setSessionId(response.sessionId);
      }

      // Add assistant response to UI
      const assistantMessage: Message = {
        role: 'assistant',
        content: response.text || JSON.stringify(response)
      };
      setMessages(prev => [...prev, assistantMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Flowise Chat Example</CardTitle>
        {sessionId && (
          <p className="text-sm text-muted-foreground">
            Session ID: {sessionId}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Messages */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {messages.length === 0 && (
            <p className="text-muted-foreground text-center py-8">
              Send a message to start chatting
            </p>
          )}
          {messages.map((message, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground ml-8'
                  : 'bg-muted mr-8'
              }`}
            >
              <p className="text-xs font-semibold mb-1 uppercase">
                {message.role}
              </p>
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            </div>
          ))}
          {isLoading && (
            <div className="bg-muted p-3 rounded-lg mr-8">
              <p className="text-xs font-semibold mb-1 uppercase">Assistant</p>
              <p className="text-sm">Thinking...</p>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-destructive/10 text-destructive p-3 rounded-lg text-sm">
            Error: {error}
          </div>
        )}

        {/* Input */}
        <div className="space-y-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type your message... (Press Enter to send)"
            className="resize-none"
            rows={3}
          />
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              Press Enter to send, Shift+Enter for new line
            </p>
            <Button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
            >
              {isLoading ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
