import { runService } from '@ecomjs/common';
import { migrations } from './migrations';
import { buildRouters } from './routes';
import { seed } from './seed';
import { loadKeys } from './security';

let keysLoaded: Promise<void> | undefined;
runService({
  name: 'identity', migrations,
  seed: async (c) => { await (keysLoaded ??= loadKeys()); await seed(c.db); },
  routers: (c) => buildRouters(c.db, c.log),
});
