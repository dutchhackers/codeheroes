import { ApplicationConfig, provideAppInitializer, ENVIRONMENT_INITIALIZER, inject, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withNavigationErrorHandler } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { connectAuthEmulator, getAuth, provideAuth } from '@angular/fire/auth';
import { connectFirestoreEmulator, getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getAnalytics, provideAnalytics, ScreenTrackingService } from '@angular/fire/analytics';

import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';
import { clearChunkReloadOnNavigationEnd, recoverFromChunkLoadError } from './core/chunk-load-recovery';

// Track emulator connections to prevent multiple calls
let authEmulatorConnected = false;
let firestoreEmulatorConnected = false;

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      appRoutes,
      withComponentInputBinding(),
      withNavigationErrorHandler((event) => recoverFromChunkLoadError(event)),
    ),
    provideAppInitializer(() => clearChunkReloadOnNavigationEnd()),
    provideHttpClient(withXhr()),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => {
      const auth = getAuth();
      if (environment.useEmulators && !authEmulatorConnected) {
        connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
        authEmulatorConnected = true;
      }
      return auth;
    }),
    provideFirestore(() => {
      const firestore = getFirestore();
      if (environment.useEmulators && !firestoreEmulatorConnected) {
        connectFirestoreEmulator(firestore, 'localhost', 8080);
        firestoreEmulatorConnected = true;
      }
      return firestore;
    }),
    ...(environment.firebase.measurementId
      ? [
          provideAnalytics(() => getAnalytics()),
          ScreenTrackingService,
          { provide: ENVIRONMENT_INITIALIZER, useValue: () => inject(ScreenTrackingService), multi: true },
        ]
      : []),
  ],
};
