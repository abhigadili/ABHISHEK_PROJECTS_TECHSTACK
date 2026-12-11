import { createReactRemote } from '@ecom/ui-react';
import { App } from './app/App';
export default { mount: createReactRemote(App) };
export const mount = createReactRemote(App);
