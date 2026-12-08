import { FC, useState, useEffect } from 'react';
import { TextField, Button, Box, Typography, Alert } from '@lm-org/rds';
import { Eye, EyeOff, ExternalLink } from 'lucide-react';
import { useApiKey } from '../../hooks/useApiKey';
import { storageService } from '../../services/storageService';

interface ApiKeyInputProps {
  onApiKeySaved?: () => void;
}

export const ApiKeyInput: FC<ApiKeyInputProps> = ({ onApiKeySaved }) => {
  const { apiKey, isValid, isValidating, error, saveApiKey, clearApiKey } = useApiKey();
  const [showKey, setShowKey] = useState(false);
  const [inputValue, setInputValue] = useState(apiKey);
  const [modelValue, setModelValue] = useState(() => storageService.getSettings().defaultModel);

  // Update input value when apiKey changes (loaded from storage)
  useEffect(() => {
    setInputValue(apiKey);
  }, [apiKey]);

  const handleSave = async () => {
    storageService.saveSettings({ defaultModel: modelValue });
    const success = await saveApiKey(inputValue, true);
    if (success) {
      onApiKeySaved?.();
    }
  };

  return (
    <Box className="space-y-4">
      <Alert severity="info">
        <Typography variant="body-small">
          Your API key is stored locally in your browser.{' '}
          <a
            href="https://openwebui.devops.lmvi.net/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[--md-sys-color-primary] hover:underline"
          >
            Get your API key
            <ExternalLink className="w-3 h-3" />
          </a>
        </Typography>
      </Alert>

      <TextField
        id="api-key"
        label="API Key"
        type={showKey ? 'text' : 'password'}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="sk-..."
        fullWidth
        error={!!error}
        helperText={
          error ||
          (isValid ? '✓ API key is valid and ready to use' : '') ||
          (isValidating ? 'Validating...' : '')
        }
        suffix={
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="flex items-center justify-center p-1 text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-on-surface]"
            aria-label={showKey ? 'Hide API key' : 'Show API key'}
          >
            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        }
      />

      <TextField
        id="model"
        label="Model"
        value={modelValue}
        onChange={(e) => setModelValue(e.target.value)}
        placeholder="anthropic/claude-haiku-4.5"
        fullWidth
        helperText="Enter the model identifier (e.g. anthropic/claude-haiku-4.5)"
      />

      <Box className="flex gap-2">
        <Button
          variant="filled"
          color="primary"
          onClick={handleSave}
          disabled={!inputValue || isValidating}
        >
          {isValidating ? 'Validating...' : 'Save'}
        </Button>

        {apiKey && (
          <Button
            variant="outlined"
            color="error"
            onClick={clearApiKey}
          >
            Clear Key
          </Button>
        )}
      </Box>

      {isValid && (
        <Alert severity="success">
          API key configured successfully! You can now generate code.
        </Alert>
      )}
    </Box>
  );
};
