import React, { useState, useEffect, useRef } from 'react';
import { useRunHistories } from '@/services/runhistories/useRunHistories';
import { saveAs } from 'file-saver';

interface ExecutionLogDialogProps {
  data: any;
  onClose: () => void;
}

const ExecutionLogDialog: React.FC<ExecutionLogDialogProps> = ({ data, onClose }) => {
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

  const highlightMatch = (content: string, match: string, index: number): string => {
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

  const onSearchInputKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && searchResults.length > 0) {
      event.preventDefault();
      setCurrentResultIndex((prevIndex) => {
        const newIndex = (prevIndex + 1) % searchResults.length;
        return newIndex;
      });
    }
  };

  const downloadFile = async () => {
    try {
      const params = {
        integrationId,
        runId,
      };
      const res: any = await getLogFile(params);
      if (res && res.body) {
        const uint8Array = new Uint8Array(res.body.data);
        const blob = new Blob([uint8Array], {
          type: 'text/log;charset=utf-8',
        });
        saveAs(blob, `RCX-FX_${integrationId}_${runId}.log`);
      }
    } catch (error) {
      console.error('Error downloading log file:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white rounded-md shadow-lg w-full max-w-3xl">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-medium">Execution Log</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* Search Bar */}
        <div className="px-6 py-3 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <input
                type="search"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={onSearchInputKeyPress}
                className="pl-10 pr-16 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              {searchResults.length > 0 && (
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-gray-500">
                  {currentResultIndex + 1}/{searchResults.length}
                </div>
              )}
            </div>
            <button
              onClick={getLogs}
              className="p-2 border border-gray-300 rounded-md hover:bg-gray-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
        
        {/* Log Content */}
        <div className="p-6">
          <div 
            ref={logContainerRef}
            className="font-mono text-sm whitespace-pre-wrap bg-white border border-gray-200 rounded p-4 h-64 overflow-y-auto"
            dangerouslySetInnerHTML={{ __html: highlightedLog || log || '' }}
          />
        </div>
        
        {/* Footer */}
        <div className="flex justify-end items-center gap-3 px-6 py-4 border-t border-gray-200">
          <button
            onClick={downloadFile}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Log
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-800"
          >
            Ok
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutionLogDialog;