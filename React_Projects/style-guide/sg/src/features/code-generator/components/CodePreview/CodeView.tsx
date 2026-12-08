import { FC, useState } from 'react';
import { Box, Button, Typography } from '@lm-org/rds';
import { Copy, Check } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeViewProps {
  code: string;
  language?: string;
}

export const CodeView: FC<CodeViewProps> = ({ code, language = 'tsx' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Box className="relative h-full overflow-hidden flex flex-col">
      <Box className="flex items-center justify-between p-4 border-b border-[--md-sys-color-outline] bg-[--md-sys-color-surface]">
        <Typography variant="label-large">
          Generated Code
        </Typography>
        <Button
          variant="tonal"
          size="small"
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </>
          )}
        </Button>
      </Box>

      <Box className="overflow-auto flex-1">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            height: '100%',
            fontSize: '14px',
          }}
          showLineNumbers
        >
          {code}
        </SyntaxHighlighter>
      </Box>
    </Box>
  );
};
