import { FC } from 'react';
import { Card, Avatar, Typography, Box, Chip } from '@lm-org/rds';
import { User, Bot, Code } from 'lucide-react';
import { Message } from '../../types/conversation';

interface ChatMessageProps {
  message: Message;
  onSelectCode?: (code: string) => void;
}

export const ChatMessage: FC<ChatMessageProps> = ({ message, onSelectCode }) => {
  const isUser = message.role === 'user';
  const hasClickableCode = !isUser && message.hasCode && message.extractedCode && !message.isStreaming;

  // Strip markdown code blocks from assistant messages for display
  const displayText = isUser
    ? message.content
    : message.content.replace(/```[\s\S]*?```/g, '').trim();

  const handleClick = () => {
    if (hasClickableCode) {
      onSelectCode?.(message.extractedCode!);
    }
  };

  return (
    <Box className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} mb-4`}>
      {/* Avatar */}
      <Avatar
        className={`
          flex-shrink-0
          ${isUser ? 'bg-[--md-sys-color-primary]' : 'bg-[--md-sys-color-secondary]'}
        `}
        size="sm"
      >
        {isUser ? (
          <User className="w-5 h-5 text-[--md-sys-color-on-primary]" />
        ) : (
          <Bot className="w-5 h-5 text-[--md-sys-color-on-secondary]" />
        )}
      </Avatar>

      {/* Message Content */}
      <Box className="flex-1 min-w-0">
        <Card
          className={`
            ${isUser ? 'bg-[--md-sys-color-primary-container]' : 'bg-[--md-sys-color-surface-variant]'}
            ${hasClickableCode ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
          `}
          onClick={hasClickableCode ? handleClick : undefined}
        >
          <Box className="p-4">
            {/* Streaming indicator */}
            {message.isStreaming && (
              <Typography variant="label-small" className="text-[--md-sys-color-on-surface-variant] mb-2">
                Generating...
              </Typography>
            )}

            {/* Message text or Code Generated chip */}
            {displayText ? (
              <Typography
                variant="body-medium"
                className={`
                  whitespace-pre-wrap break-words
                  ${isUser ? 'text-[--md-sys-color-on-primary-container]' : 'text-[--md-sys-color-on-surface-variant]'}
                `}
              >
                {displayText}
              </Typography>
            ) : (
              hasClickableCode && (
                <Chip
                  label="Code Generated"
                  icon={<Code className="w-4 h-4" />}
                  color="secondary"
                />
              )
            )}

            {/* Click hint for code messages */}
            {hasClickableCode && displayText && (
              <Box className="flex items-center gap-1 mt-2">
                <Code className="w-3 h-3 text-[--md-sys-color-on-surface-variant] opacity-60" />
                <Typography variant="label-small" className="text-[--md-sys-color-on-surface-variant] opacity-60">
                  Click to view code
                </Typography>
              </Box>
            )}

            {/* Timestamp */}
            <Typography
              variant="label-small"
              className="text-[--md-sys-color-on-surface-variant] mt-2 opacity-70"
            >
              {new Date(message.timestamp).toLocaleTimeString()}
            </Typography>
          </Box>
        </Card>
      </Box>
    </Box>
  );
};
