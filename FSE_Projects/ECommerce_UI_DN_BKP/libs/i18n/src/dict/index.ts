import { common } from './common';
import { shop } from './shop';
import { account } from './account';
import { admin } from './admin';
import { explorer } from './explorer';
import { extra } from './extra';
/** English text → [Telugu, Hindi]. */
export const DICT: Record<string, [string, string]> = { ...common, ...shop, ...account, ...admin, ...explorer, ...extra };
