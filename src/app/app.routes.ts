import { Routes } from '@angular/router';
import { authGuard, startGuard } from './guards/auth.guard';
const page=()=>import('./routed-page.component').then(m=>m.RoutedPageComponent);
const branch=()=>import('./routed-page.component').then(m=>m.GameBranchComponent);
export const routes:Routes=[
 {path:'',pathMatch:'full',canActivate:[startGuard],loadComponent:page},
 {path:'login',loadComponent:page,title:'National Space Program | Acceso'},
 {path:'registro',loadComponent:page,title:'National Space Program | Registro'},
 {path:'panel',redirectTo:'inicio',pathMatch:'full'},
 {path:'enciclopedia',redirectTo:'wikipedia',pathMatch:'full'},
 {path:'inicio',canActivate:[authGuard],loadComponent:page,title:'National Space Program'},
 {path:'wikipedia',canActivate:[authGuard],loadComponent:page,data:{library:true},title:'NSP | Enciclopedia',pathMatch:'full'},
 {path:'wikipedia/articulo/:id',canActivate:[authGuard],loadComponent:page,data:{library:true},title:'NSP | Artículo'},
 ...['imagen-del-dia','asteroides','agujeros-negros'].map(path=>({path:'wikipedia/'+path,canActivate:[authGuard],loadComponent:page,data:{library:true},title:'NSP | Enciclopedia'})),
 {path:'juego',canActivate:[authGuard],canDeactivate:[(component: {canLeave():boolean|Promise<boolean>})=>component.canLeave()],loadComponent:page,data:{game:true},title:'NSP | Juego',children:[{path:'',pathMatch:'full',loadComponent:branch},...['faro','nodo','infiltracion'].map(path=>({path,loadComponent:branch}))]},
 {path:'**',redirectTo:''}
];
