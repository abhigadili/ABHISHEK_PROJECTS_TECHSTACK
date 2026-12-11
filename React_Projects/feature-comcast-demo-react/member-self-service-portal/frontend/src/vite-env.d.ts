/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RCX_MODE?: 'mock' | 'http';
  readonly VITE_RCX_BASE_URL?: string;
  readonly VITE_RCX_TOKEN?: string;
  /** crud loyaltyId to fetch in http mode - see services/rcx/http/liveClient.ts */
  readonly VITE_RCX_LOYALTY_ID?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }
