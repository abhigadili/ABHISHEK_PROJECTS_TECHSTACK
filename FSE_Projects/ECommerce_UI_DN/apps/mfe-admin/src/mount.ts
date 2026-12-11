import { createAngularRemote } from '@ecom/ui-angular';
import { RootComponent } from './app/root';
import { routes } from './app/routes';
const mount = createAngularRemote({ root: RootComponent, routes });
export { mount };
export default { mount };
