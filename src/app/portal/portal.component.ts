import { Component, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { bindPortal } from './portal.js';
import { LibraryOptions } from '../encyclopedia/encyclopedia.component';
export type MountedView={destroy():void};
export type GameMount=(host:HTMLElement)=>MountedView;
@Component({selector:'app-portal',standalone:true,templateUrl:'./portal.component.html',styleUrl:'./portal.component.css',encapsulation:ViewEncapsulation.None,host:{style:'display:block;width:100%;height:100%'}})
export class PortalComponent {
 private host=inject(ElementRef<HTMLElement>);
 connect(mountGame:GameMount,mountLibrary:(host:HTMLElement,options:LibraryOptions)=>MountedView):MountedView {
  return bindPortal(this.host.nativeElement,mountGame,{mountLibrary});
 }
}
