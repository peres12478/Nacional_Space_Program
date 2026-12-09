export const SOURCE_PATHS:Record<string,string>;
export const MISSION_PATHS:string[];
export interface RouteInfo {kind:string;path:string;source?:string;query?:string;articleId?:string;mission?:number;registration?:boolean;}
export function routeInfo(value:string):RouteInfo;
export function pathForGameState(state:any):string;
export function missionAllowed(mission:number,snapshot:any):boolean;
