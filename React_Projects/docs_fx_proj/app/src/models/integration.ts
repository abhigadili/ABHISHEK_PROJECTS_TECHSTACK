// import { useState } from "react";

// Dependencies.ts
export interface Dependency {
  name: string;
  type: string;
  list: string[];
}

// Alerts.ts
export interface Alert {
  name: string;
  type: string;
  email: string;
}

// Scheduling.ts
export interface Scheduling {
  effectiveDate: any;
  repeating: boolean;
  frequency: number;
  repeatInterval: number;
  controlRate: number;
}

// InputProperties.ts
export interface InputProperties {
  connection: string;
  inputMustExist: boolean;
  maxRetries: number;
  retryIntervalSeconds: number;
  path: string;
  archivePath: string;
  filePattern: string;
}

// ResponseProperties.ts
export interface ResponseProperties {
  connection: string;
  filePattern: string;
  path: string;
  archivePath: string;
}

// ErrorCodeMapping.ts
export interface ErrorCodeMapping {
  rcxErrorCode: string;
  partnerErrorCode: string;
  description: string;
}

// Parameters.ts
export interface Parameter {
  name: string;
  type: string;
  value: string;
}

// Integration.ts
export interface Integration {
  name: string;
  description: string;
  status: string;
  partner: string;
  template: string;
  inputProperties: InputProperties;
  responseProperties: ResponseProperties;
  scheduling: Scheduling;
  alerts: Alert[];
  dependencies: Dependency[];
  errorCodeMapping: ErrorCodeMapping[];
  parameters: Parameter[];
  events: any[];
}

export const defaultIntegration: Integration = {
  name: '',
  description: '',
  status: 'Revision',
  partner: '',
  template: '',
  inputProperties: {
    connection: '',
    inputMustExist: false,
    maxRetries: 0,
    retryIntervalSeconds: 0,
    path: '',
    archivePath: '',
    filePattern: '',
  },
  responseProperties: {
    connection: '',
    path: '',
    archivePath: '',
    filePattern: '',
  },
  scheduling: {
    effectiveDate: null,
    repeating: false,
    frequency: 0,
    repeatInterval: 0,
    controlRate: 0,
  },
  alerts: [],
  dependencies: [],
  errorCodeMapping: [],
  parameters: [],
  events: [],
};

// const [integration, setIntegration] = useState<Integration>(defaultIntegration);
