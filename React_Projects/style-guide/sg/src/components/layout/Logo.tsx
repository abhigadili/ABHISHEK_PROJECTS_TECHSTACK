import { useState } from "react";

import { rcxLogo } from "../../config/logo-urls";
import { useTheme } from "../../theme";

interface LogoProps {
  isExpanded: boolean;
}

export function Logo({ isExpanded }: LogoProps) {
  const [shortLogoLoaded, setShortLogoLoaded] = useState(false);
  const [fullLogoLoaded, setFullLogoLoaded] = useState(false);
  const { theme } = useTheme();

  // Set logo paths based on theme using public assets
  const fullLogoSrc =
    theme === "dark"
      ? rcxLogo.fullWhite
      : rcxLogo.fullColor
  const shortLogoSrc =
    theme === "dark"
      ? rcxLogo.shortWhite
      : rcxLogo.shortColor

  return (
    <div className="h-16 flex items-center">
      <div className="flex-1 relative w-full">
        {/* Short Logo - Always load first */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[56px] transition-opacity duration-300 ease-out ${!isExpanded ? "opacity-100" : "opacity-0"
            } group-hover/nav:opacity-0`}
        >
          {!shortLogoLoaded ? (
            <div className="flex items-center justify-center w-[56px] h-[56px]">
              <span
                className={`text-xl font-bold ${theme === "dark" ? "text-[--md-sys-color-on-surface]" : "text-rds-primary"
                  }`}
              >
                R
              </span>
            </div>
          ) : null}
          <img
            src={shortLogoSrc}
            alt="ReactorCX Icon"
            width="56"
            height="56"
            className={`w-[56px] h-[56px] ${shortLogoLoaded ? "visible" : "invisible"
              }`}
            onLoad={() => setShortLogoLoaded(true)}
            style={{ objectFit: "contain" }}
          />
        </div>

        {/* Full Logo - Load after short logo */}
        <div
          className={`left-4 -translate-y-1/2 max-w-[200px] transition-opacity duration-300 ease-out ${isExpanded ? "opacity-100" : "opacity-0"
            } group-hover/nav:opacity-100`}
        >
          {!fullLogoLoaded ? (
            <div className="flex items-center justify-center h-10">
              <span
                className={`text-xl font-bold ${theme === "dark" ? "text-[--md-sys-color-on-surface]" : "text-rds-primary"
                  }`}
              >
                ReactorCX
              </span>
            </div>
          ) : null}
          <img
            src={fullLogoSrc}
            alt="ReactorCX Full Logo"
            width="160"
            height="40"
            className={`mt-10 max-w-[160px] ${fullLogoLoaded ? "visible" : "invisible"
              }`}
            onLoad={() => setFullLogoLoaded(true)}
            style={{ objectFit: "contain" }}
          />
        </div>
      </div>
    </div>
  );
}
