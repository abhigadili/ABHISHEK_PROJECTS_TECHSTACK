/**
 * Custom URL Serializer
 * Handles URL encoding/decoding with special handling for + characters
 */
export class CustomUrlSerializer {
  private parse(url: string): string {
    return url.replace(/\+/gi, '%2B');
  }

  private serialize(url: string): string {
    return url.replace(/\+/gi, '%2B');
  }

  public encodeUrl(url: string): string {
    return this.serialize(this.parse(url));
  }

  public decodeUrl(url: string): string {
    return url.replace(/%2B/gi, '+');
  }
}

export default CustomUrlSerializer;

