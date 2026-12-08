import { useUiConfig } from '@/services/ui-config/useUiConfig';
import { Tooltip } from '@lm-org/rds';
import React, { ReactNode, useEffect, useState } from 'react';

interface EllipsisTextProps {
  ellipsisContent: string;
  content?: ReactNode;
  ellipsisMaxLength?: number;
  className?: string;
  showEllipsis?: boolean;
}

const EllipsisText: React.FC<EllipsisTextProps> = ({
  ellipsisContent,
  content,
  ellipsisMaxLength,
  className = '',
  showEllipsis = true,
}) => {
  const { importCommonProperties } = useUiConfig();
  const [ellipsisCommonProps, setEllipsisCommonProps] = useState<any>({});
  const [truncatedText, setTruncatedText] = useState<string>('');
  useEffect(() => {
    const getImportProperties = async () => {
      const commonProps = await importCommonProperties();
      setEllipsisCommonProps(commonProps);
    };
    getImportProperties();
  }, []);
  useEffect(() => {
    const maxLen =
      ellipsisMaxLength ?? ellipsisCommonProps?.ellipsisMaxLength ?? 50;
    const text =
      showEllipsis && ellipsisContent.length > maxLen
        ? ellipsisContent.substring(0, maxLen) + '…'
        : '';
    setTruncatedText(text);
  }, [content, ellipsisCommonProps]);
  return (
    <>
      {(!showEllipsis || !truncatedText) && (
        <span>{content || ellipsisContent}</span>
      )}
      {showEllipsis && truncatedText && (
        <Tooltip className="tooltip-ellipsis" title={ellipsisContent}>
          <span
            className={`truncate block overflow-hidden whitespace-nowrap ${className}`}
          >
            {truncatedText}
          </span>
        </Tooltip>
      )}
    </>
  );
};

export default EllipsisText;
