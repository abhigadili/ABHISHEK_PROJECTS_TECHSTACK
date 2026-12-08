// Dependencies.ts
export class Dependencies {
  name: string;
  type: string;
  integrations: any[];

  constructor() {
    this.name = '';
    this.type = 'All Must Succeed';
    this.integrations = [];
  }
}

// Alerts.ts
export class Alert {
  name: string;
  type: string;
  email: string;

  constructor() {
    this.name = '';
    this.type = '';
    this.email = '';
  }
}

// Scheduling.ts
export class Scheduling {
  effectiveDate: any;
  repeating: boolean;
  frequency: number;
  repeatInterval: number;
  controlRate: number;

  constructor() {
    this.repeating = false;
    this.frequency = 0;
    this.repeatInterval = 0;
    this.controlRate = 0;
    this.effectiveDate = null;
  }
}

// InputProperties.ts
export class InputProperties {
  connectionType: string;
  connection: string;
  inputMustExist: boolean;
  maxRetries: number;
  retryIntervalSeconds: number;
  path: string;
  archivePath: string;
  filePattern: string;

  constructor() {
    this.connectionType = '';
    this.connection = '';
    this.inputMustExist = false;
    this.maxRetries = 0;
    this.retryIntervalSeconds = 0;
    this.path = '';
    this.archivePath = '';
    this.filePattern = '';
  }
}

// ResponseProperties.ts
export class ResponseProperties {
  connectionType: string;
  connection: string;
  filePattern: string;
  path: string;
  archivePath: string;

  constructor() {
    this.connectionType = '';
    this.connection = '';
    this.path = '';
    this.archivePath = '';
    this.filePattern = '';
  }
}

// ErrorCodeMapping.ts
export class ErrorCodeMapping {
  rcxErrorCode: string;
  partnerErrorCode: string;
  description: string;

  constructor() {
    this.rcxErrorCode = '';
    this.partnerErrorCode = '';
    this.description = '';
  }
}

// Parameters.ts
export class Parameter {
  name: string;
  type: string;
  value: string;

  constructor() {
    this.name = '';
    this.type = '';
    this.value = '';
  }
}

// Integration.ts
export class Integration {
  name: string;
  description: string;
  status: string;
  partner: string | any;
  template: string;
  inputProperties: InputProperties;
  responseProperties: ResponseProperties;
  scheduling: Scheduling;
  alerts: Alert[];
  dependencies: Dependencies;
  errorCodeMapping: ErrorCodeMapping[];
  parameters: Parameter[];

  constructor() {
    this.name = '';
    this.description = '';
    this.status = 'Revision';
    this.partner = '';
    this.template = '';
    this.inputProperties = new InputProperties();
    this.responseProperties = new ResponseProperties();
    this.scheduling = new Scheduling();
    this.alerts = [];
    this.dependencies = new Dependencies();
    this.errorCodeMapping = [];
    this.parameters = [];
  }
}

export const defaultIntegration: Integration = new Integration();
