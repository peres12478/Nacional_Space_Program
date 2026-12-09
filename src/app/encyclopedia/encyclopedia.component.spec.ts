import { TestBed } from '@angular/core/testing';
import { EncyclopediaComponent } from './encyclopedia.component';

describe('EncyclopediaComponent',()=>{
 beforeEach(async()=>{await TestBed.configureTestingModule({imports:[EncyclopediaComponent]}).compileComponents();});
 it('consulta mediante Fetch y muestra resultados sin interpretar HTML externo',async()=>{
  const fixture=TestBed.createComponent(EncyclopediaComponent);fixture.detectChanges();const root:HTMLElement=fixture.nativeElement;
  const fetcher=jasmine.createSpy('fetch').and.resolveTo(new Response(JSON.stringify({results:[{id:3,title:'Agujero negro',extract:'<img src=x>',url:'https://es.wikipedia.org/?curid=3'}]}),{status:200}));const view=fixture.componentInstance.connect({onBack:()=>{},token:'test',fetcher});
  try{root.querySelector<HTMLButtonElement>('[data-topic]')!.click();await fixture.whenStable();await new Promise(r=>setTimeout(r,0));expect(fetcher.calls.mostRecent().args[0]).toContain('/api/astronomy/search?q=');expect(root.querySelector('.astro-result h2')?.textContent).toBe('Agujero negro');expect(root.querySelector('.astro-result img')).toBeNull();}finally{view.destroy();}
 });
});
