import { createHttp, createSessionStore } from '@hrp/session';
import { API_BASE_URL } from './config';

/** The one-and-only authentication session of the whole micro-frontend application. */
export const session = createSessionStore(API_BASE_URL);
export const http = createHttp(API_BASE_URL, session);
