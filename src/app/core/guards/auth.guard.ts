import { inject } from '@angular/core';

import {
  CanActivateFn,
  CanActivateChildFn,
  Router
} from '@angular/router';

import { AuthService } from '../services/auth.service';


function checkAuthentication(url: string) {

  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: {
      returnUrl: url
    }
  });

}


// Parent Route Guard

export const authGuard: CanActivateFn = (route, state) => {

  return checkAuthentication(state.url);

};


// Child Route Guard

export const authChildGuard: CanActivateChildFn = (childRoute, state) => {

  return checkAuthentication(state.url);

};