import { Component, ElementRef, ViewEncapsulation, inject } from '@angular/core';
import { bindEncyclopedia } from './encyclopedia.js';
export interface LibraryOptions {onBack:()=>void;token:string;fetcher?:typeof fetch;initialSource?:string;onSource?:(source:string)=>void;initialQuery?:string;articleId?:string;onSearch?:(query:string)=>void;onArticle?:(id:string)=>void;}
@Component({selector:'app-encyclopedia',standalone:true,templateUrl:'./encyclopedia.component.html',styleUrl:'./encyclopedia.component.css',encapsulation:ViewEncapsulation.None,host:{style:'display:block;width:100%;height:100%'}})
export class EncyclopediaComponent {
 private host=inject(ElementRef<HTMLElement>);
 connect(options:LibraryOptions){return bindEncyclopedia(this.host.nativeElement,options);}
}
