import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, provideRouter } from '@angular/router';
import { AuthService } from '../auth.service';
import { authGuard, guestGuard, startGuard } from './auth.guard';

describe('NSP auth guards',()=>{
 let authenticated:boolean,validate:jasmine.Spy;
 const route={} as ActivatedRouteSnapshot,state={} as RouterStateSnapshot;
 beforeEach(()=>{authenticated=false;validate=jasmine.createSpy('validateSession').and.resolveTo(null);TestBed.configureTestingModule({providers:[provideRouter([]),{provide:AuthService,useValue:{validateSession:validate,isAuthenticated:()=>authenticated}}]});});
 async function run(guard:typeof authGuard){return await TestBed.runInInjectionContext(()=>guard(route,state));}
 it('blocks anonymous private access',async()=>{const result=await run(authGuard);expect(TestBed.inject(Router).serializeUrl(result as ReturnType<Router['createUrlTree']>)).toBe('/login');expect(validate).toHaveBeenCalled();});
 it('allows a validated user through',async()=>{authenticated=true;expect(await run(authGuard)).toBeTrue();});
 it('resumes the session on root but keeps the explicit login available',async()=>{authenticated=true;const result=await run(startGuard);expect(TestBed.inject(Router).serializeUrl(result as ReturnType<Router['createUrlTree']>)).toBe('/inicio');expect(await run(guestGuard)).toBeTrue();});
 it('allows login when anonymous but blocks private access when offline',async()=>{expect(await run(guestGuard)).toBeTrue();validate.and.rejectWith(new Error('offline'));const result=await run(authGuard);expect(TestBed.inject(Router).serializeUrl(result as ReturnType<Router['createUrlTree']>)).toBe('/login');});
});
