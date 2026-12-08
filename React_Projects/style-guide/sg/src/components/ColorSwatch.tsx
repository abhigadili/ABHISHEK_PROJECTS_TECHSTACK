import { Copy, Check } from "lucide-react";
import React, { useState } from "react";
import { Tooltip } from "./common/Tooltip/Tooltip";

interface ColorSwatchProps {
  color: string;
  name: string;
  value: string;
  description?: string;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({
  color,
  name,
  value,
  description,
}) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div
        className="h-24 rounded-[4px] relative group cursor-pointer"
        style={{
          backgroundColor: `var(${color})`,
          border: `1px solid var(--md-sys-color-outline-variant)`,
        }}
      >
        <Tooltip
          title={copied ? "Copied!" : "Copy color variable to clipboard"}
        >
          <button
            type="button"
            onClick={copyToClipboard}
            className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10 rounded-[4px] focus:opacity-100"
            aria-label={
              copied
                ? "Copied color variable"
                : "Copy color variable to clipboard"
            }
          >
            {copied ? (
              <Check className="w-6 h-6 text-white" />
            ) : (
              <Copy className="w-6 h-6 text-white" />
            )}
          </button>
        </Tooltip>
      </div>
      <div className="space-y-1">
        <div className="flex flex-col">
          <span className="font-medium text-[--md-sys-color-on-surface] w-full">
            {name}
          </span>
          <code className="text-sm text-[--md-sys-color-on-surface-variant] w-full">
            {value}
          </code>
        </div>
        {description && (
          <p className="text-sm text-[--md-sys-color-on-surface-variant] pt-2">
            {description}
          </p>
        )}
      </div>
    </div>
  );
};

interface ColorGroupProps {
  title: string;
  description?: string;
  colors: {
    name: string;
    value: string;
    description?: string;
  }[];
}

export const ColorGroup: React.FC<ColorGroupProps> = ({
  title,
  description,
  colors,
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-xl font-medium text-[--md-sys-color-on-surface]">
          {title}
        </h3>
        {description && (
          <p className="text-[--md-sys-color-on-surface-variant]">
            {description}
          </p>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {colors.map((color, index) => (
          <ColorSwatch
            key={index}
            color={color.value}
            name={color.name}
            value={color.value}
            description={color.description}
          />
        ))}
      </div>
    </div>
  );
};
