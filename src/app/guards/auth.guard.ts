import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth.service';
export const authGuard:CanActivateFn=async()=>{const auth=inject(AuthService),router=inject(Router);try{await auth.validateSession();}catch{}return auth.isAuthenticated()?true:router.createUrlTree(['/login']);};
// Root resumes a validated session; /login remains an explicit public page.
export const startGuard:CanActivateFn=async()=>{const auth=inject(AuthService),router=inject(Router);try{await auth.validateSession();}catch{}return router.createUrlTree([auth.isAuthenticated()?'/inicio':'/login']);};
export const guestGuard:CanActivateFn=()=>true;
