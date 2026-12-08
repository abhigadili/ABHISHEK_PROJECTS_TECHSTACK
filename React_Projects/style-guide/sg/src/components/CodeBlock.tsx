import { Check, ChevronDown, ChevronUp, Copy, Download } from "lucide-react";
import Prism from "prismjs";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-css";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-tsx";
import "prismjs/components/prism-typescript";
import "prismjs/themes/prism-tomorrow.css";
import React, { useEffect, useRef, useState } from "react";
import { Tooltip } from "./common/Tooltip/Tooltip";

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  fileName?: string;
  downloadable?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = "tsx",
  title,
  fileName,
  downloadable = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showReadMore, setShowReadMore] = useState(false);
  const codeRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    Prism.highlightAll();

    // Check if code block height exceeds 500px
    if (codeRef.current) {
      const height = codeRef.current.scrollHeight;
      if (height > 500) {
        setShowReadMore(true);
      }
    }
  }, [code]);

  const copyToClipboard = () => {
    // Avoid re-render flicker by deferring state updates to next frame
    navigator.clipboard.writeText(code).then(() => {
      requestAnimationFrame(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      });
    });
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const downloadFile = () => {
    if (!fileName) return;

    const element = document.createElement("a");
    const file = new Blob([code], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = fileName;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="relative">
      {title && (
        <div className="bg-[--md-sys-color-surface-container-highest] px-4 py-2 rounded-t-[4px] border-b flex items-center justify-between">
          <span className="text-sm font-medium text-[--md-sys-color-on-surface]">
            {title}
          </span>
          {downloadable && fileName && (
            <button
              onClick={downloadFile}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[--md-sys-color-on-primary] bg-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-hover] rounded-[4px] transition-colors"
              title={`Download ${fileName}`}
            >
              <Download className="w-3 h-3" />
              Download
            </button>
          )}
        </div>
      )}
      <div
        className={`relative ${
          title ? "rounded-b-[4px]" : "rounded-[4px]"
        } overflow-hidden`}
      >
        <div className="absolute top-2 right-2 flex items-center gap-2 z-10">
          {downloadable && fileName && !title && (
            <button
              onClick={downloadFile}
              className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[--md-sys-color-on-primary] bg-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-hover] rounded-[4px] transition-colors"
              title={`Download ${fileName}`}
            >
              <Download className="w-3 h-3" />
              Download
            </button>
          )}
          <Tooltip title={copied ? "Copied!" : "Copy code to clipboard"}>
            <button
              onClick={copyToClipboard}
              className="mt-2.5 p-2 rounded-[4px] bg-[--md-sys-color-surface] hover:bg-[--md-sys-color-surface-container] transition-[background-color,opacity] border border-[--md-sys-color-outline-variant] will-change-[background-color,opacity]"
              aria-label={copied ? "Copied code" : "Copy code to clipboard"}
            >
              {copied ? (
                <Check className="w-4 h-4 text-[--md-sys-color-primary]" />
              ) : (
                <Copy className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
              )}
            </button>
          </Tooltip>
        </div>

        <div
          className={`${
            showReadMore && !isExpanded ? "max-h-[200px] overflow-hidden" : ""
          } transition-all duration-300 ease-in-out`}
        >
          <pre ref={codeRef} className="p-4 overflow-x-auto rounded-[4px]">
            <code className={`language-${language}`}>{code}</code>
          </pre>
        </div>

        {showReadMore && (
          <div className="relative">
            {!isExpanded && (
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[--md-sys-color-surface-container] to-transparent pointer-events-none" />
            )}
            <div className="flex justify-center p-6 bg-[--md-sys-color-surface-container] border-t border-[--md-sys-color-outline-variant]">
              <button
                onClick={toggleExpanded}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[--md-sys-color-on-secondary] bg-[--md-sys-color-secondary] hover:bg-[--md-sys-color-secondary-hover] rounded-[4px] transition-colors shadow-sm"
              >
                {isExpanded ? (
                  <>
                    <ChevronUp className="w-4 h-4" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    Read More
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
