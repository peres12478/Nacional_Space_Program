import type {LibraryOptions} from '../encyclopedia/encyclopedia.component';
export type MountedView={destroy():void};
export function bindPortal(host:HTMLElement,mountGame:(host:HTMLElement)=>MountedView,options?:{mountLibrary?:(host:HTMLElement,options:LibraryOptions)=>MountedView;fetcher?:typeof fetch}):MountedView;
export function mountPortalUI(host:HTMLElement,mountGame:(host:HTMLElement)=>MountedView):MountedView;
