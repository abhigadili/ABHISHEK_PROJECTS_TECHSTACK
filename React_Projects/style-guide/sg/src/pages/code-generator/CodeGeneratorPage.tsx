import { FC, useState, useEffect } from 'react';
import { Box, Button, Dialog } from '@lm-org/rds';
import { Settings, Plus, Sparkles } from 'lucide-react';
import { CodeGeneratorProvider } from '../../features/code-generator/context/CodeGeneratorContext';
import { ChatInterface } from '../../features/code-generator/components/ChatInterface';
import { CodePreview } from '../../features/code-generator/components/CodePreview';
import { SettingsPanel } from '../../features/code-generator/components/SettingsPanel';
import { useApiKey } from '../../features/code-generator/hooks/useApiKey';
import { PageHeader } from '../../components/PageHeader';

const CodeGeneratorPageContent: FC = () => {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewCode, setPreviewCode] = useState('');
  const { isValid, isLoading, reloadKey } = useApiKey();

  // Show settings dialog if API key not configured (only after initial load)
  useEffect(() => {
    if (!isLoading && !isValid) {
      setSettingsOpen(true);
    }
  }, [isLoading, isValid]);

  const handleNewChat = () => {
    window.location.reload(); // Simple approach to reset conversation
  };

  const handleCloseSettings = () => {
    setSettingsOpen(false);
  };

  const handleApiKeySaved = async () => {
    await reloadKey();
    setSettingsOpen(false);
  };

  return (
    <Box className="h-[calc(100vh-6rem)] flex flex-col">
      {/* Header */}
      <Box className="px-6 pt-4 pb-3">
        <Box className="flex items-start justify-between gap-4">
          <PageHeader
            icon={<Sparkles className="w-6 h-6" />}
            title="Code Generator"
            description="AI-powered React component generation using the ReactorCX Design System. Describe what you want to build, and get RDS-compliant code instantly."
          />
          <Box className="flex gap-2 shrink-0">
            {isValid && (
              <Button
                variant="outlined"
                size="small"
                onClick={handleNewChat}
              >
                <Plus className="w-4 h-4 mr-2" />
                New Chat
              </Button>
            )}
            <Button
              variant="outlined"
              size="small"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Main Content: Split View */}
      <Box className="flex-1 flex overflow-hidden mx-6 mb-4 rounded-xl border border-[--md-sys-color-outline-variant]">
        {/* Chat Interface (Left) */}
        <Box className="w-1/2 border-r border-[--md-sys-color-outline-variant]">
          <ChatInterface onCodeGenerated={setPreviewCode} disabled={!isValid} />
        </Box>

        {/* Code Preview (Right) */}
        <Box className="w-1/2">
          <CodePreview code={previewCode} />
        </Box>
      </Box>

      {/* Settings Dialog */}
      <Dialog
        open={settingsOpen}
        onClose={handleCloseSettings}
        title="Settings"
        width="lg"
      >
        <SettingsPanel onApiKeySaved={handleApiKeySaved} />
      </Dialog>
    </Box>
  );
};

// Wrap with provider
export const CodeGeneratorPage: FC = () => {
  return (
    <CodeGeneratorProvider>
      <CodeGeneratorPageContent />
    </CodeGeneratorProvider>
  );
};

export default CodeGeneratorPage;
