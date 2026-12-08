export type MountedView={destroy():void};
export function createAuthenticatedApp(host: HTMLElement, mountGame: (host: HTMLElement)=>MountedView, mountPortal?: (host: HTMLElement, mountGame: (host: HTMLElement)=>MountedView)=>MountedView): MountedView;
