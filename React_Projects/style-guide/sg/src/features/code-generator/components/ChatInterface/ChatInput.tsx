import { FC, useState, KeyboardEvent, useRef } from 'react';
import { Box } from '@lm-org/rds';
import { Send } from 'lucide-react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const ChatInput: FC<ChatInputProps> = ({
  onSend,
  disabled = false,
  placeholder = 'Describe the component you want to create...',
}) => {
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (input.trim() && !disabled) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box
      className={`rounded-xl bg-[--md-sys-color-surface-container-lowest] transition-colors ${focused
          ? 'border-[--md-sys-color-primary]'
          : 'border-[--md-sys-color-outline-variant]'
        } ${disabled ? 'opacity-60' : ''}`}
      onClick={() => textareaRef.current?.focus()}
    >
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        disabled={disabled}
        rows={3}
        className="w-full resize-none bg-transparent outline-none p-4 pb-2 text-sm text-[--md-sys-color-on-surface] placeholder:text-[--md-sys-color-on-surface-variant]"
      />
      <Box className="flex justify-end px-3 pb-3">
        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          className="flex items-center justify-center w-9 h-9 rounded-lg bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </button>
      </Box>
    </Box>
  );
};
