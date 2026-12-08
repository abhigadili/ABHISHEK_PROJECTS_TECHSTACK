import React from "react";

import { CodeBlock } from "./CodeBlock";
import { Accordion } from "./common/Accordion/Accordion";

interface CollapsibleCodeBlockProps {
  title?: string;
  code: string;
  language?: string;
  defaultExpanded?: boolean;
  className?: string;
}

export const CollapsibleCodeBlock: React.FC<CollapsibleCodeBlockProps> = ({
  title = "View Code",
  code,
  language = "tsx",
  defaultExpanded = false,
  className = "",
}) => {
  return (
    <div className={className}>
      <Accordion
        title={title}
        defaultExpanded={defaultExpanded}
        variant="code"
        className="border-[--md-sys-color-outline-variant] rounded-[4px]"
      >
        <CodeBlock code={code} language={language} />
      </Accordion>
    </div>
  );
};
