import { FC } from 'react';
import { Box, Typography } from '@lm-org/rds';
import { ApiKeyInput } from './ApiKeyInput';

interface SettingsPanelProps {
  onApiKeySaved?: () => void;
}

export const SettingsPanel: FC<SettingsPanelProps> = ({ onApiKeySaved }) => {
  return (
    <Box>
      <Typography variant="body-medium" className="text-[--md-sys-color-on-surface-variant] mb-6">
        Configure your API key to start generating code
      </Typography>

      <ApiKeyInput onApiKeySaved={onApiKeySaved} />
    </Box>
  );
};
