/** Shapes of the generated endpoint catalogue (see tools/gen-endpoints.mjs). */
export interface Schema {
  type?: string;
  format?: string;
  nullable?: boolean;
  description?: string;
  enum?: unknown[];
  example?: unknown;
  name?: string;
  required?: string[];
  properties?: Record<string, Schema>;
  items?: Schema;
  additional?: Schema;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
}
export interface ParamInfo {
  in: 'path' | 'query' | 'header' | 'cookie';
  name: string;
  type: string;
  required: boolean;
  description: string;
  enum?: unknown[];
  example?: unknown;
  default?: unknown;
}
export interface BodyInfo {
  contentType: string;
  required: boolean;
  schema: Schema;
  example: unknown;
  isFile?: boolean;
}
export interface ResponseInfo {
  status: string;
  description: string;
  schema: Schema | null;
  example: unknown;
}
export type AuthKind = string; // anonymous | user | policy:Staff | policy:AdminOnly | policy:StaffOrService | policy:ServiceOnly | roles:...
export interface EndpointInfo {
  id: string;
  name: string;
  service: string;
  serviceLabel: string;
  port: number;
  tag: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  summary: string;
  auth: AuthKind;
  internal: boolean;
  needsCookie: boolean;
  params: ParamInfo[];
  body: BodyInfo | null;
  responses: ResponseInfo[];
  url: { gateway: string; service: string };
  observedKey: string;
}
