export interface EndingOptions {onReplay:()=>void|Promise<void>;onHome:()=>void|Promise<void>}
export interface EndingView {show():void;destroy():void;readonly visible:boolean}
export function bindEndingMenu(el:HTMLElement,options:EndingOptions):EndingView;
export function mountEndingMenu(host:HTMLElement,options:EndingOptions):EndingView;
