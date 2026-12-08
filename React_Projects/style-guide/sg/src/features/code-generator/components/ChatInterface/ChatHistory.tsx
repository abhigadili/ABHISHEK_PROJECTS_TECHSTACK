import { FC, useEffect, useRef } from 'react';
import { Box, Typography } from '@lm-org/rds';
import { Message } from '../../types/conversation';
import { ChatMessage } from './ChatMessage';

interface ChatHistoryProps {
  messages: Message[];
  onSelectCode?: (code: string) => void;
}

export const ChatHistory: FC<ChatHistoryProps> = ({ messages, onSelectCode }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <Box className="flex items-center justify-center h-full">
        <Box className="text-center max-w-md px-6">
          <Typography variant="headline-medium" className="mb-4 text-[--md-sys-color-on-surface]">
            Welcome to RDS Code Generator
          </Typography>
          <Typography variant="body-large" className="text-[--md-sys-color-on-surface-variant] mb-6">
            Describe the React component you want to create, and I'll generate
            RDS-compliant code for you.
          </Typography>
          <Box className="space-y-2">
            <Typography variant="label-large" className="text-[--md-sys-color-on-surface]">
              Try these examples:
            </Typography>
            <Typography variant="body-medium" className="text-[--md-sys-color-on-surface-variant]">
              "Create a login form with email and password fields"
            </Typography>
            <Typography variant="body-medium" className="text-[--md-sys-color-on-surface-variant]">
              "Make a search bar with filters"
            </Typography>
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-6"
    >
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
          onSelectCode={onSelectCode}
        />
      ))}
    </Box>
  );
};
