import { Routes } from '@angular/router';

// The whole portfolio is one page (App renders it, or its not-found view for other paths).
// The catch-all only stops the router from throwing NG04002 on those other paths.
export const routes: Routes = [{ path: '**', children: [] }];
