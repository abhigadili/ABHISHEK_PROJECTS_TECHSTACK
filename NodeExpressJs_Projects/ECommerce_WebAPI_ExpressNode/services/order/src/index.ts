import { runService } from '@ecomjs/common';
import { migrations } from './migrations';
import { buildRouters } from './routes';
import { startSaga } from './saga';

runService({ name: 'order', migrations, routers: (c) => buildRouters(c.db, c.log), setup: async (c) => startSaga(c.db, c.log) });
