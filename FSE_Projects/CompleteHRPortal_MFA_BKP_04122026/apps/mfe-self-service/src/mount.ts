import { createAngularRemote } from '@hrp/ui-angular';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
export const mount = createAngularRemote({ root: AppComponent, routes });
