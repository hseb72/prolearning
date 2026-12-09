import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { installFrenchSpacing } from './app/core/typography';

// Espaces insécables autour de « », :, ;, ! et ? dans tout ce qui s'affiche (cf. typography.ts).
installFrenchSpacing(document.body);

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
