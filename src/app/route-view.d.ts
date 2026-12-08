import type { AuthSession } from '../login/auth-session.js';
import type { RouteInfo } from './navigation.js';
import type { LibraryOptions } from './encyclopedia/encyclopedia.component';
export interface RouteView{updateGameRoute(path:string):void;canLeave():Promise<boolean>;destroy():void;}
export interface GameView{start():void;destroy():void;flush?():Promise<void>;}
export function mountRouteView(host:HTMLElement,route:RouteInfo,options:{auth:AuthSession;navigate:(url:string,replace?:boolean)=>void;mountGame:(host:HTMLElement,onState:(state:any)=>void)=>GameView|Promise<GameView>;mountLibrary:(host:HTMLElement,options:LibraryOptions)=>{destroy():void}}):RouteView;
