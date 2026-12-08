export interface PauseOptions {onResume:()=>void;onExit:()=>void|Promise<void>}
export interface PauseView {show():void;hide():void;report(message:string):void;destroy():void;readonly visible:boolean}
export function bindPauseMenu(el:HTMLElement,options:PauseOptions):PauseView;
export function mountPauseMenu(host:HTMLElement,options:PauseOptions):PauseView;
