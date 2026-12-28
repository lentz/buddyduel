import { inject } from '@angular/core';
import {
  CanActivateChildFn,
  CanActivateFn,
  RedirectCommand,
  Router,
} from '@angular/router';

import { AuthService } from './auth.service';

const returnUrlKey = 'buddyduel.returnUrl';

function takeReturnUrl(): string | null {
  try {
    const url = sessionStorage.getItem(returnUrlKey);
    if (url !== null) {
      sessionStorage.removeItem(returnUrlKey);
    }
    return url;
  } catch {
    return null;
  }
}

export const requireLogin: CanActivateChildFn = (_, state) => {
  // A new destination supersedes any abandoned login in this tab.
  takeReturnUrl();
  if (inject(AuthService).isAuthenticated()) {
    return true;
  }

  try {
    // Keep the link in this tab while the user visits Auth0.
    sessionStorage.setItem(returnUrlKey, state.url);
  } catch {
    // Login should still work if browser storage is blocked or full.
  }

  return new RedirectCommand(inject(Router).parseUrl('/login'), {
    browserUrl: state.url,
  });
};

export const resumeAfterLogin: CanActivateFn = () => {
  // The callback loads / in a new document. Always honor in-app trips home.
  const router = inject(Router);
  const url = takeReturnUrl();
  if (url && !router.navigated && inject(AuthService).isAuthenticated()) {
    return router.parseUrl(url);
  }
  return true;
};
