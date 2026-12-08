/**
 * Encode Params Interceptor
 * Encodes HTTP request parameters using custom encoder
 */

interface HttpRequest {
  url: string;
  method?: string;
  headers?: HeadersInit;
  body?: any;
  params?: Record<string, string>;
}

class CustomEncoder implements HttpParameterCodec {
  encodeKey(key: string): string {
    return encodeURIComponent(key);
  }

  encodeValue(value: string): string {
    return encodeURIComponent(value);
  }

  decodeKey(key: string): string {
    return decodeURIComponent(key);
  }

  decodeValue(value: string): string {
    return decodeURIComponent(value);
  }
}

interface HttpParameterCodec {
  encodeKey(key: string): string;
  encodeValue(value: string): string;
  decodeKey(key: string): string;
  decodeValue(value: string): string;
}

/**
 * Encode HTTP request parameters
 */
export class EncodeHttpParamsInterceptor {
  private encoder: CustomEncoder;

  constructor() {
    this.encoder = new CustomEncoder();
  }

  intercept(request: HttpRequest): HttpRequest {
    if (!request.params) {
      return request;
    }

    const encodedParams: Record<string, string> = {};
    
    Object.entries(request.params).forEach(([key, value]) => {
      encodedParams[this.encoder.encodeKey(key)] = this.encoder.encodeValue(value);
    });

    return {
      ...request,
      params: encodedParams
    };
  }
}

export default EncodeHttpParamsInterceptor;

