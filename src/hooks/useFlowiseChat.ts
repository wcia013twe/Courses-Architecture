import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface FlowiseChatOptions {
  chatflowId?: string;
  sessionId?: string;
  overrideConfig?: Record<string, unknown>;
}

interface FlowiseResponse {
  text?: string;
  question?: string;
  chatId?: string;
  sessionId?: string;
  [key: string]: unknown;
}

export function useFlowiseChat() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (
    question: string,
    options: FlowiseChatOptions = {}
  ): Promise<FlowiseResponse | null> => {
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: functionError } = await supabase.functions.invoke('flowise-chat', {
        body: {
          question,
          ...options
        }
      });

      if (functionError) {
        throw functionError;
      }

      return data as FlowiseResponse;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    sendMessage,
    isLoading,
    error
  };
}
