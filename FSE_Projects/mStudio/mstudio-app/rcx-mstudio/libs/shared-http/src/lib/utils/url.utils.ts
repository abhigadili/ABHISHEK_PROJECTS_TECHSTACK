import { getRestUrl } from '../../../../shared-utils/src/lib/utils/validation.utils';
/**
 * Default base URL resolver that replaces 'mstudio' with gateway endpoints
 * Handles both 'green' environment (frontend-gateway) and regular (frontendgateway)
 */
export const defaultBaseURLResolver = (): string => {
  return getRestUrl();
};

/**
 * Create a base URL resolver that uses a specific gateway name
 */
export const createGatewayURLResolver = (gatewayName: string) => {
  return (): string => {
    return 'https://rcx-mstudio.qa.rcx-dev7.lmvi.net'.replace('mstudio', gatewayName);
  };
};
