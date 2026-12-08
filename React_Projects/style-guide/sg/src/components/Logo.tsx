import React from "react";

import { rcxLogo } from "../config/logo-urls";

interface LogoProps {
  isExpanded: boolean;
}

export function Logo({ isExpanded }: LogoProps) {
  return (
    <div className="h-10 flex items-center">
      {isExpanded ? (
        <img
          src={rcxLogo.fullColor}
          alt="ReactorCX Full Logo"
          width="160"
          height="32"
          className="max-h-10 max-w-[160px] object-contain"
        />
      ) : (
        <img
          src={rcxLogo.shortColor}
          alt="ReactorCX Icon"
          width="40"
          height="40"
          className="max-h-10 max-w-[40px] object-contain"
        />
      )}
    </div>
  );
}
