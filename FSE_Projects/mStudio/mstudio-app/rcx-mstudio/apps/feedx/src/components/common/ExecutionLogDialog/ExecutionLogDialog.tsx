import React, { useState, useEffect, useRef } from 'react';
import { useRunHistories } from '@/services/runhistories/useRunHistories';
import { saveAs } from 'file-saver';
import { Button, TextField, Typography } from '@lm-org/rds';
import { Download, RotateCw, Search, X } from 'lucide-react';

interface ExecutionLogDialogProps {
  data: any;
  onClose: () => void;
}

const ExecutionLogDialog: React.FC<ExecutionLogDialogProps> = ({
  data,
  onClose,
}) => {
  const [integrationId, setIntegrationId] = useState<string>('');
  const [runId, setRunId] = useState<string>('');
  const [log, setLog] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [highlightedLog, setHighlightedLog] = useState<string>('');
  const [searchResults, setSearchResults] = useState<number[]>([]);
  const [currentResultIndex, setCurrentResultIndex] = useState<number>(0);
  const logContainerRef = useRef<HTMLDivElement>(null);
  const { getLogFile } = useRunHistories();

  useEffect(() => {
    setIntegrationId(data?.integrationId?._id || data?.integrationId || '');
    setRunId(data?.runId || '');
  }, [data]);

  useEffect(() => {
    if (integrationId && runId) {
      getLogs();
    }
  }, [integrationId, runId]);

  useEffect(() => {
    if (log) {
      onSearchInputChange();
    }
  }, [searchTerm, log]);

  useEffect(() => {
    if (searchResults.length > 0) {
      updateHighlightedLog();
    }
  }, [currentResultIndex, searchResults]);

  const getLogs = async () => {
    try {
      const params = {
        integrationId,
        runId,
      };
      const res: any = await getLogFile(params);
      if (res && res.data) {
        const uint8Array = new Uint8Array(res.data);
        const blob = new Blob([uint8Array], {
          type: 'text/log;charset=utf-8',
        });
        const reader = new FileReader();
        reader.onloadend = () => {
          const content = (reader.result as string) || '';
          setLog(content);
        };
        reader.readAsText(blob);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
  };

  const onSearchInputChange = () => {
    const results = findSearchResults(log, searchTerm);
    setSearchResults(results);
    setCurrentResultIndex(0);

    if (results.length > 0 || searchResults.length > 0) {
      updateHighlightedLog();
    }
    if (results.length === 0) {
      setHighlightedLog(log);
    }
  };

  const findSearchResults = (content: string, term: string): number[] => {
    const results: number[] = [];
    if (term) {
      const regex = new RegExp(term, 'gi');
      let match;
      while ((match = regex.exec(content)) !== null) {
        results.push(match.index);
      }
    }
    return results;
  };

  const updateHighlightedLog = () => {
    if (searchResults.length > 0 && searchTerm) {
      const result = searchResults[currentResultIndex];
      const match = log.substring(result, result + searchTerm.length);
      setHighlightedLog(highlightMatch(log, match, result));
      setTimeout(() => scrollToResult(currentResultIndex), 50);
    } else {
      setHighlightedLog(log);
    }
  };

  const highlightMatch = (
    content: string,
    match: string,
    index: number
  ): string => {
    if (currentResultIndex > 0) {
      const beforeMatch = content.substring(0, index);
      const afterMatch = content.substring(index);
      const replacedAfterMatch = afterMatch.replace(
        match,
        `<span class="bg-yellow-300 font-bold result-${currentResultIndex}">${match}</span>`
      );
      return beforeMatch + replacedAfterMatch;
    } else {
      return content.replace(
        match,
        `<span class="bg-yellow-300 font-bold result-${currentResultIndex}">${match}</span>`
      );
    }
  };

  const scrollToResult = (index: number) => {
    setTimeout(() => {
      const resultElement = document.querySelector(`.result-${index}`);
      if (resultElement) {
        resultElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const onSearchInputKeyPress = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === 'Enter' && searchResults.length > 0) {
      event.preventDefault();
      updateCurrentResultIndex();
    }
  };

  const updateCurrentResultIndex = () => {
    setCurrentResultIndex(prevIndex => {
      const newIndex = (prevIndex + 1) % searchResults.length;
      return newIndex;
    });
  }

  const downloadFile = async () => {
    try {
      const params = {
        integrationId,
        runId,
      };
      const res: any = await getLogFile(params);
      if (res && res.data) {
        const uint8Array = new Uint8Array(res.data);
        const blob = new Blob([uint8Array], {
          type: 'text/log;charset=utf-8',
        });
        saveAs(blob, `RCX-FX_${integrationId}_${runId}.log`);
      } else {
        console.error('No data received from server');
      }
    } catch (error) {
      console.error('Error downloading log file:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-md shadow-lg flex flex-col" > {/* style={{ width: '70vw', maxHeight: '80vh' }} */}
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 flex-shrink-0">
          <Typography variant="title-medium" as="h4" className="typography-title-medium-text">Execution Log</Typography>
          <Button size="icon" onClick={onClose}>
            <X />
          </Button>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-3 border-b border-gray-200 flex-shrink-0">
          <div className="flex items-center justify-end space-x-2">
            <div className="relative w-[35%]">

              <TextField type="text" label="" autoComplete="off"
                id="txtExecutionDialog" name="txtSearch" value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyPress={onSearchInputKeyPress}
                prefix={
                  <Button size="icon" aria-label="Search" onClick={updateCurrentResultIndex} >
                    <Search strokeWidth="2.35" />
                  </Button>
                }
              autoFocus></TextField>

              {searchTerm.length > 0 && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-gray-500">
                  <Button className={`mr-1`} size="icon" aria-label="Clear" onClick={() => { setSearchTerm(''); setHighlightedLog(log); onSearchInputChange() }} >
                    <X strokeWidth="2" className="w-4 h-4" />
                  </Button>
                  {searchResults.length > 0 && <div>
                    {currentResultIndex + 1}/{searchResults.length}
                  </div>}
                </div>
              )}

            </div>
            <Button size="icon" iconVariant="outlined" iconShape="square"
              variant="outlined" onClick={getLogs} > <RotateCw /> </Button>
          </div>
        </div>

        {/* Resizable log content container */}
        <div className="flex-1 p-6 overflow-auto" style={{ minHeight: "200px" }}>
          <Typography variant="title-small" as="h5" className="font-weight-headline !text-[14px]">
            <div
              ref={logContainerRef}
              className="font-mono text-sm whitespace-pre-wrap bg-white border border-gray-200 rounded p-4 h-full overflow-auto min-h-[100px] min-w-[500px]"
              style={{
                maxHeight: "calc(80vh - 200px)",
                maxWidth: "calc(80vw - 200px)",
                resize: "both"
              }}
              dangerouslySetInnerHTML={{ __html: highlightedLog || log || '' }}
            />
          </Typography>
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center gap-3 px-6 py-4 border-t border-gray-200 flex-shrink-0">
          <Button
            variant="outlined"
            leftIcon={<Download  className="w-5 h-5"/>}
            onClick={downloadFile}
          >
            Download Log
          </Button>
          <Button onClick={onClose}>Ok</Button>
        </div>
      </div>
    </div>
  );
};

export default ExecutionLogDialog;
