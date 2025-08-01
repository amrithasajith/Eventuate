import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authServices = inject(AuthService)
  const router = inject(Router)

  const expectedRole = route.data?.['role'] // if it is user or admin 
  const actualRole =  authServices.getRole()

  if(authServices.isLoggedIn() && actualRole === expectedRole){
    return true;
  }
  // Redirect to login if not authorized
  return router.createUrlTree(['/login']);
}