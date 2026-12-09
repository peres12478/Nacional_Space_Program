import { Injectable, computed, signal } from '@angular/core';
import { createAuthSession } from '../login/auth-session.js';
import type { AuthSession, AuthPhase, Session, LoginCredentials, RegistrationCredentials } from '../login/auth-session.js';

// Angular singleton: authentication and session state, not game progress.
// The shared implementation uses Fetch, validated by the real NSP backend.
@Injectable({providedIn:'root'})
export class AuthService implements AuthSession {
 private readonly core=createAuthSession();
 private readonly current=signal<Session|null>(this.core.getSession());
 private readonly currentPhase=signal<AuthPhase>(this.core.getPhase());
 readonly session=this.current.asReadonly();
 readonly phase=this.currentPhase.asReadonly();
 readonly isAuthenticated=computed(()=>this.phase()==='authenticated'&&this.session()!==null);
 readonly username=computed(()=>this.session()?.username??'');
 getSession(){return this.core.getSession();}
 getPhase(){return this.core.getPhase();}
 private sync(){this.current.set(this.core.getSession());this.currentPhase.set(this.core.getPhase());}
 async login(body:LoginCredentials){try{return await this.core.login(body);}finally{this.sync();}}
 async register(body:RegistrationCredentials){try{return await this.core.register(body);}finally{this.sync();}}
 async validateSession(){try{return await this.core.validateSession();}finally{this.sync();}}
 async logout(){const result=this.core.logout();this.sync();try{await result;}finally{this.sync();}}
}
