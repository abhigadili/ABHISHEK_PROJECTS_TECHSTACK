import { Check, CheckCircle, X, XCircle } from "lucide-react";
import React from "react";

import { Card } from "./common/Card";

interface BestPracticeItem {
  text: string;
  description?: string;
}

interface BestPracticesProps {
  doItems: BestPracticeItem[];
  dontItems: BestPracticeItem[];
  variant?: "simple" | "detailed";
  className?: string;
}

export const BestPractices: React.FC<BestPracticesProps> = ({
  doItems,
  dontItems,
  variant = "simple",
  className = "",
}) => {
  if (variant === "simple") {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${className}`}>
        <Card className="border-l-4 border-l-[--md-sys-color-success]">
          <div className="p-6">
            <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[--md-sys-color-success-container] flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-[--md-sys-color-success]" />
              </div>
              Do&apos;s
            </h3>
            <ul className="space-y-4">
              {doItems.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[--md-sys-color-success] shrink-0 mt-1" />
                  <div>
                    <p className="text-[--md-sys-color-on-surface] font-medium">
                      {item.text}
                    </p>
                    {item.description && (
                      <p className="text-sm text-[--md-sys-color-on-surface-variant] mt-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card className="border-l-4 border-l-[--md-sys-color-error]">
          <div className="p-6">
            <h3 className="text-xl font-medium text-[--md-sys-color-on-surface] mb-6 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[--md-sys-color-error-container] flex items-center justify-center">
                <XCircle className="w-5 h-5 text-[--md-sys-color-error]" />
              </div>
              Don&apos;ts
            </h3>
            <ul className="space-y-4">
              {dontItems.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <X className="w-5 h-5 text-[--md-sys-color-error] shrink-0 mt-1" />
                  <div>
                    <p className="text-[--md-sys-color-on-surface] font-medium">
                      {item.text}
                    </p>
                    {item.description && (
                      <p className="text-sm text-[--md-sys-color-on-surface-variant] mt-1">
                        {item.description}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    );
  }

  // Detailed variant (default)
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${className}`}>
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-[--md-sys-color-success-container] rounded-full flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-[--md-sys-color-success]" />
          </div>
          <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
            Do&apos;s
          </h3>
        </div>
        <ul className="space-y-3">
          {doItems.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="w-2 h-2 bg-[--md-sys-color-success] rounded-full mt-2 flex-shrink-0" />
              <div>
                <span className="font-medium text-[--md-sys-color-on-surface]">
                  {item.text}
                </span>
                {item.description && (
                  <span className="text-[--md-sys-color-on-surface-variant]">
                    {" "}
                    {item.description}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-[--md-sys-color-error-container] rounded-full flex items-center justify-center">
            <XCircle className="w-5 h-5 text-[--md-sys-color-error]" />
          </div>
          <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
            Don&apos;ts
          </h3>
        </div>
        <ul className="space-y-3">
          {dontItems.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="w-2 h-2 bg-[--md-sys-color-error] rounded-full mt-2 flex-shrink-0" />
              <div>
                <span className="font-medium text-[--md-sys-color-on-surface]">
                  {item.text}
                </span>
                {item.description && (
                  <span className="text-[--md-sys-color-on-surface-variant]">
                    {" "}
                    {item.description}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
};
