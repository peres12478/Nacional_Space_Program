import { Component,ElementRef,ViewEncapsulation,inject } from '@angular/core';
import { bindEndingMenu,EndingOptions } from './ending-menu.js';
@Component({selector:'app-ending-menu',standalone:true,templateUrl:'./ending-menu.component.html',styleUrl:'./ending-menu.component.css',encapsulation:ViewEncapsulation.None,host:{style:'display:contents'}})
export class EndingMenuComponent {private host=inject(ElementRef<HTMLElement>);connect(options:EndingOptions){return bindEndingMenu(this.host.nativeElement.querySelector<HTMLElement>('.nsp-ending')!,options);}}
