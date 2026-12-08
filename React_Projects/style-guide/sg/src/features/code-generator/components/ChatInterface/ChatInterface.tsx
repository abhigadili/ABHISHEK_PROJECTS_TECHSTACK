import { FC, useEffect } from 'react';
import { Box, Alert } from '@lm-org/rds';
import { X } from 'lucide-react';
import { useCodeGeneratorContext } from '../../context/CodeGeneratorContext';
import { useCodeGenerator } from '../../hooks/useCodeGenerator';
import { ChatHistory } from './ChatHistory';
import { ChatInput } from './ChatInput';

interface ChatInterfaceProps {
  onCodeGenerated?: (code: string) => void;
  disabled?: boolean;
}

export const ChatInterface: FC<ChatInterfaceProps> = ({ onCodeGenerated, disabled: externalDisabled = false }) => {
  const { state, setError } = useCodeGeneratorContext();
  const { generateCode, isGenerating, error } = useCodeGenerator();

  // Automatically update preview when new code is generated
  useEffect(() => {
    const messages = state.currentConversation?.messages || [];
    const lastMessage = messages[messages.length - 1];

    // Update preview if the last message is from assistant and has code
    if (lastMessage?.role === 'assistant' &&
      lastMessage?.extractedCode &&
      !lastMessage?.isStreaming) {
      onCodeGenerated?.(lastMessage.extractedCode);
    }
  }, [state.currentConversation?.messages, onCodeGenerated]);

  const handleSendMessage = async (message: string) => {
    await generateCode(message, true); // Enable streaming
  };

  return (
    <Box className="flex flex-col h-full">
      {/* Error Alert */}
      {error && (
        <Box className="p-4 pb-0">
          <Alert
            severity="error"
            className="mb-0"
            action={
              <button
                onClick={() => setError(null)}
                className="text-[--md-sys-color-on-error-container] hover:opacity-70"
              >
                <X className="w-5 h-5" />
              </button>
            }
          >
            {error}
          </Alert>
        </Box>
      )}

      {/* Chat History */}
      <ChatHistory
        messages={state.currentConversation?.messages || []}
        onSelectCode={onCodeGenerated}
      />

      {/* Chat Input */}
      <Box className="border-t p-4">
        <ChatInput
          onSend={handleSendMessage}
          disabled={isGenerating || externalDisabled}
          placeholder={
            externalDisabled
              ? 'Configure your API key in Settings to start generating code...'
              : isGenerating
                ? 'Generating response...'
                : 'Describe the component you want to create...'
          }
        />
      </Box>
    </Box>
  );
};
