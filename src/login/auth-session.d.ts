export type AuthPhase='checking'|'anonymous'|'authenticated'|'offline';
export interface Session {id:number;username:string;email:string;loggedAt:string;token:string;progress?:{revision:number;snapshot:unknown};}
export interface LoginCredentials {username:string;password:string;}
export interface RegistrationCredentials extends LoginCredentials {email:string;}
export interface AuthSession {
 getSession():Session|null;
 getPhase():AuthPhase;
 login(body:LoginCredentials):Promise<Session>;
 register(body:RegistrationCredentials):Promise<Session>;
 validateSession():Promise<Session|null>;
 logout():Promise<void>;
}
export function createAuthSession(options?:{fetcher?:typeof fetch;storage?:Pick<Storage,'getItem'|'setItem'|'removeItem'>|null}):AuthSession;
