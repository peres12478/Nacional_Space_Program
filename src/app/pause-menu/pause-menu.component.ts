import { Component, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { bindPauseMenu, PauseOptions } from './pause-menu.js';
@Component({selector:'app-pause-menu',standalone:true,templateUrl:'./pause-menu.component.html',styleUrl:'./pause-menu.component.css',encapsulation:ViewEncapsulation.None,host:{style:'display:contents'}})
export class PauseMenuComponent {
 private host=inject(ElementRef<HTMLElement>);
 connect(options:PauseOptions){return bindPauseMenu(this.host.nativeElement.querySelector<HTMLElement>('.nsp-pause')!,options);}
}
