import type {PauseOptions,PauseView} from '../app/pause-menu/pause-menu.js';
import type {EndingOptions,EndingView} from '../app/ending-menu/ending-menu.js';
export function createGame(host: HTMLElement, onState?: (state: any)=>void, options?:{mountPause?:(host:HTMLElement,options:PauseOptions)=>PauseView;mountEnding?:(host:HTMLElement,options:EndingOptions)=>EndingView}): {start():void;flush():Promise<void>;destroy(): void; getState(): any};
