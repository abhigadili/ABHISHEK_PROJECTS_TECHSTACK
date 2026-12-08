import { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { openwebuiService } from '../services/openwebuiService';

export function useApiKey() {
  const [apiKey, setApiKey] = useState<string>('');
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load API key from storage on mount
  useEffect(() => {
    const loadStoredKey = async () => {
      const settings = storageService.getSettings();
      if (settings.rememberApiKey) {
        const storedKey = storageService.getApiKey(settings.encryptApiKey);
        if (storedKey) {
          setApiKey(storedKey);
          await validateAndInitialize(storedKey);
        }
      }
      setIsLoading(false);
    };

    loadStoredKey();
  }, []);

  const validateAndInitialize = async (key: string): Promise<boolean> => {
    setIsValidating(true);
    setError(null);

    try {
      const model = storageService.getSettings().defaultModel;
      const valid = await openwebuiService.validateApiKey(key, model);

      if (valid) {
        openwebuiService.initialize({
          apiKey: key,
          model,
        });
        setIsValid(true);
        return true;
      } else {
        setIsValid(false);
        setError('Invalid API key');
        return false;
      }
    } catch (err) {
      setIsValid(false);
      setError(err instanceof Error ? err.message : 'Validation failed');
      return false;
    } finally {
      setIsValidating(false);
    }
  };

  const saveApiKey = async (key: string, remember = true): Promise<boolean> => {
    const settings = storageService.getSettings();

    if (remember) {
      storageService.saveApiKey(key, settings.encryptApiKey);
      storageService.saveSettings({ rememberApiKey: true });
    }

    setApiKey(key);
    return validateAndInitialize(key);
  };

  const clearApiKey = () => {
    storageService.clearApiKey();
    setApiKey('');
    setIsValid(false);
    setError(null);
  };

  const reloadKey = async () => {
    setIsLoading(true);
    const settings = storageService.getSettings();
    if (settings.rememberApiKey) {
      const storedKey = storageService.getApiKey(settings.encryptApiKey);
      if (storedKey) {
        setApiKey(storedKey);
        await validateAndInitialize(storedKey);
      }
    }
    setIsLoading(false);
  };

  return {
    apiKey,
    isValid,
    isValidating,
    isLoading,
    error,
    saveApiKey,
    clearApiKey,
    reloadKey,
  };
}
