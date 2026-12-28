import {
  provideHttpClient,
  withInterceptorsFromDi,
  withXhr
} from '@angular/common/http';
import {
  enableProdMode,
  importProvidersFrom,
  provideZoneChangeDetection,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule, bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, Routes } from '@angular/router';

import { AppComponent } from 'app/app.component';
import { requireLogin, resumeAfterLogin } from 'app/auth/auth.guard';
import { DuelComponent } from 'app/duels/duel.component';
import { DuelWeekComponent } from 'app/duel-weeks/duel-week.component';
import { HomeComponent } from 'app/home/home.component';
import { UserProfileComponent } from 'app/user-profile/user-profile.component';
import { environment } from 'environments/environment';

if (environment.production) {
  enableProdMode();
}

const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomeComponent,
    canActivate: [resumeAfterLogin],
  },
  { path: 'login', component: HomeComponent },
  {
    path: '',
    canActivateChild: [requireLogin],
    children: [
      { path: 'duels/:id', component: DuelComponent },
      { path: 'duel-weeks/:id', component: DuelWeekComponent },
      { path: 'profile', component: UserProfileComponent },
    ],
  },
  { path: '**', redirectTo: '/' },
];

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    importProvidersFrom(BrowserModule, FormsModule),
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
    provideRouter(routes),
  ],
}).catch((err) => console.error(err));
