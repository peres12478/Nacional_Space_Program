import { AfterViewInit, ApplicationRef, Component, ElementRef, EnvironmentInjector, NgZone, OnDestroy, ViewChild, createComponent, inject } from '@angular/core';
import { createGame } from '../game/engine.js';
import { createAuthenticatedApp } from '../login/login.js';
import { PortalComponent, GameMount } from './portal/portal.component';
import { EncyclopediaComponent, LibraryOptions } from './encyclopedia/encyclopedia.component';
import { PauseMenuComponent } from './pause-menu/pause-menu.component';
import { EndingMenuComponent } from './ending-menu/ending-menu.component';
import type { EndingOptions, EndingView } from './ending-menu/ending-menu.js';
import type { PauseOptions, PauseView } from './pause-menu/pause-menu.js';
@Component({selector:'app-root',standalone:true,templateUrl:'./app.component.html',styleUrl:'./app.component.css'})
export class AppComponent implements AfterViewInit, OnDestroy {
 @ViewChild('host',{static:true}) host!: ElementRef<HTMLElement>;
 private zone=inject(NgZone);private injector=inject(EnvironmentInjector);private appRef=inject(ApplicationRef);private app?:ReturnType<typeof createAuthenticatedApp>;
 private library(host:HTMLElement,options:LibraryOptions){const el=document.createElement('app-encyclopedia');host.append(el);const ref=createComponent(EncyclopediaComponent,{environmentInjector:this.injector,hostElement:el});this.appRef.attachView(ref.hostView);ref.changeDetectorRef.detectChanges();const ui=ref.instance.connect(options);return{destroy:()=>{ui.destroy();this.appRef.detachView(ref.hostView);ref.destroy();el.remove();}};}
 private portal(host:HTMLElement,mountGame:GameMount){const el=document.createElement('app-portal');host.append(el);const ref=createComponent(PortalComponent,{environmentInjector:this.injector,hostElement:el});this.appRef.attachView(ref.hostView);ref.changeDetectorRef.detectChanges();const ui=ref.instance.connect(mountGame,(target,options)=>this.library(target,options));return{destroy:()=>{ui.destroy();this.appRef.detachView(ref.hostView);ref.destroy();el.remove();}};}
 private pause(host:HTMLElement,options:PauseOptions):PauseView{const el=document.createElement('app-pause-menu');host.append(el);const ref=createComponent(PauseMenuComponent,{environmentInjector:this.injector,hostElement:el});this.appRef.attachView(ref.hostView);ref.changeDetectorRef.detectChanges();const ui=ref.instance.connect(options);return{show:()=>ui.show(),hide:()=>ui.hide(),get visible(){return ui.visible;},destroy:()=>{ui.destroy();this.appRef.detachView(ref.hostView);ref.destroy();el.remove();}};}
 private ending(host:HTMLElement,options:EndingOptions):EndingView{const el=document.createElement('app-ending-menu');host.append(el);const ref=createComponent(EndingMenuComponent,{environmentInjector:this.injector,hostElement:el});this.appRef.attachView(ref.hostView);ref.changeDetectorRef.detectChanges();const ui=ref.instance.connect(options);return{show:()=>ui.show(),get visible(){return ui.visible;},destroy:()=>{ui.destroy();this.appRef.detachView(ref.hostView);ref.destroy();el.remove();}};}
 ngAfterViewInit(){this.zone.runOutsideAngular(()=>{this.app=createAuthenticatedApp(this.host.nativeElement,host=>createGame(host,undefined,{mountPause:(target,options)=>this.pause(target,options),mountEnding:(target,options)=>this.ending(target,options)}),(host,mountGame)=>this.portal(host,mountGame));});}
 ngOnDestroy(){this.app?.destroy();}
}
