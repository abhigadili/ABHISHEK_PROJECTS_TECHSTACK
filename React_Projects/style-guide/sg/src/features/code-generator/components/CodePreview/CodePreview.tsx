import { FC } from 'react';
import { Box, Typography } from '@lm-org/rds';
import { Code } from 'lucide-react';
import { CodeView } from './CodeView';

interface CodePreviewProps {
  code: string;
}

export const CodePreview: FC<CodePreviewProps> = ({ code }) => {
  if (!code) {
    return (
      <Box className="flex items-center justify-center h-full">
        <Box className="text-center px-6">
          <Code className="w-16 h-16 mx-auto mb-4 text-[--md-sys-color-on-surface-variant] opacity-50" />
          <Typography variant="headline-small" className="text-[--md-sys-color-on-surface] mb-2">
            No Code Generated Yet
          </Typography>
          <Typography variant="body-large" className="text-[--md-sys-color-on-surface-variant]">
            Generated code will appear here
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box className="h-full">
      <CodeView code={code} />
    </Box>
  );
};
