import {AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, inject} from '@angular/core';
import {ActivatedRoute, NavigationEnd, Router, RouterOutlet} from '@angular/router';
import {AuthService} from './auth.service';
import {routeInfo} from './navigation.js';
import {mountRouteView, RouteView} from './route-view.js';
import {mountEncyclopedia} from './encyclopedia/encyclopedia.js';

// One mount boundary per route, with a persistent parent for the three game child routes.
@Component({selector:'app-routed-page',standalone:true,imports:[RouterOutlet],templateUrl:'./routed-page.component.html',styleUrl:'./routed-page.component.css'})
export class RoutedPageComponent implements AfterViewInit,OnDestroy {
 @ViewChild('host',{static:true}) host!:ElementRef<HTMLElement>;
 private router=inject(Router);private route=inject(ActivatedRoute);private auth=inject(AuthService);private zone=inject(NgZone);
 private view?:RouteView;private subscription?:{unsubscribe():void};private isGame=false;
 ngAfterViewInit(){
  this.isGame=this.route.snapshot.data['game']===true;
  const render=()=>{this.view?.destroy();this.view=mountRouteView(this.host.nativeElement,routeInfo(this.router.url),{auth:this.auth,navigate:(url,replace)=>{void this.zone.run(()=>this.router.navigateByUrl(url,{replaceUrl:replace}));},mountGame:async(host,onState)=>{const {createGame}=await import('../game/engine.js');return createGame(host,onState);},mountLibrary:mountEncyclopedia});};
  this.zone.runOutsideAngular(()=>{this.subscription=this.router.events.subscribe(e=>{if(e instanceof NavigationEnd){if(!this.view)render();else if(this.isGame)this.view.updateGameRoute(e.urlAfterRedirects);else if(this.route.snapshot.data['library']===true)render();}});queueMicrotask(()=>{if(!this.view&&!this.router.getCurrentNavigation())render();});});
 }
 canLeave(){return this.view?.canLeave()??true;}
 ngOnDestroy(){this.subscription?.unsubscribe();this.view?.destroy();}
}
@Component({selector:'app-game-branch',standalone:true,template:''})
export class GameBranchComponent {}
