import { useState } from 'react';
import { useCodeGeneratorContext } from '../context/CodeGeneratorContext';
import { openwebuiService } from '../services/openwebuiService';
import { promptBuilder } from '../services/promptBuilder';

export function useCodeGenerator() {
  const { state, addMessage, updateMessage, setGenerating, setError } = useCodeGeneratorContext();
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

  const generateCode = async (prompt: string, useStreaming = true) => {
    if (!openwebuiService.isInitialized()) {
      setError('API key not configured. Please add your OpenWebUI API key in settings.');
      return;
    }

    try {
      setGenerating(true);
      setError(null);

      // Add user message
      addMessage('user', prompt);

      if (useStreaming) {
        await generateWithStreaming(prompt);
      } else {
        await generateWithoutStreaming(prompt);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate code';
      setError(errorMessage);
      console.error('Code generation error:', err);
    } finally {
      setGenerating(false);
      setStreamingMessageId(null);
    }
  };

  const generateWithStreaming = async (prompt: string) => {
    // Create placeholder message for streaming
    const assistantMessage = addMessage('assistant', '');
    setStreamingMessageId(assistantMessage.id);

    let fullContent = '';

    try {
      const stream = openwebuiService.generateCodeStream({
        prompt,
        conversationHistory: state.currentConversation?.messages,
      });

      for await (const chunk of stream) {
        if (chunk.isComplete) {
          // Final update with extracted code
          const hasCode = promptBuilder.hasCode(fullContent);
          const extractedCode = hasCode ? promptBuilder.extractCodeFromResponse(fullContent) : undefined;

          updateMessage(assistantMessage.id, {
            content: fullContent,
            isStreaming: false,
            hasCode,
            extractedCode: extractedCode || undefined,
          });
        } else {
          fullContent += chunk.delta;
          updateMessage(assistantMessage.id, {
            content: fullContent,
            isStreaming: true,
          });
        }
      }
    } catch (error) {
      // Clean up failed streaming message
      updateMessage(assistantMessage.id, {
        content: fullContent || 'Error generating response',
        isStreaming: false,
      });
      throw error;
    }
  };

  const generateWithoutStreaming = async (prompt: string) => {
    const response = await openwebuiService.generateCode({
      prompt,
      conversationHistory: state.currentConversation?.messages,
    });

    addMessage('assistant', response);
  };

  return {
    generateCode,
    isGenerating: state.isGenerating,
    streamingMessageId,
    error: state.error,
  };
}
