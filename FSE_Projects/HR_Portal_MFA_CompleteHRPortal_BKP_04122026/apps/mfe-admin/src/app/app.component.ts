import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({ selector: 'hrp-admin-root', standalone: true, imports: [RouterOutlet], template: '<router-outlet />' })
export class AppComponent {}
