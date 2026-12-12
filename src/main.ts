import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig).catch((err) => console.error(err));

// Visit counts and real-user speed, loaded after the page is idle so they never delay it.
// Both only report from the deployed site; on localhost they do nothing.
const startInsights = () => {
  import('@vercel/analytics').then(({ inject }) => inject());
  import('@vercel/speed-insights').then(({ injectSpeedInsights }) => injectSpeedInsights());
};
if (typeof window !== 'undefined') {
  window.addEventListener(
    'load',
    () => ('requestIdleCallback' in window ? requestIdleCallback(startInsights, { timeout: 4000 }) : setTimeout(startInsights, 2000)),
    { once: true },
  );
}
