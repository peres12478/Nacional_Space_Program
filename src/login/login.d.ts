import type { AuthSession } from './auth-session.js';
export type MountedView={destroy():void};
export interface AuthMountOptions {auth?:AuthSession;onAuthenticated?:()=>void;onAnonymous?:()=>void;preverified?:boolean;loginOnly?:boolean;registration?:boolean;onModeChange?:(registering:boolean)=>void;}
export function createAuthenticatedApp(host: HTMLElement, mountGame: (host: HTMLElement)=>MountedView, mountPortal?: (host: HTMLElement, mountGame: (host: HTMLElement)=>MountedView)=>MountedView, options?:AuthMountOptions): MountedView;
