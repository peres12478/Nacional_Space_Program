import { TestBed } from '@angular/core/testing';
import { PortalComponent } from './portal.component';

describe('PortalComponent',()=>{
 beforeEach(async()=>{await TestBed.configureTestingModule({imports:[PortalComponent]}).compileComponents();});
 it('muestra dos entradas principales y permite navegar a la enciclopedia',()=>{
  const fixture=TestBed.createComponent(PortalComponent);fixture.detectChanges();const root:HTMLElement=fixture.nativeElement;
  Object.assign(window,{__NSP_AUTH_USER:'QA',__NSP_AUTH:{token:'test'}});
  const library=jasmine.createSpy('library').and.returnValue({destroy:()=>{}});const view=fixture.componentInstance.connect(()=>({destroy:()=>{}}),library);
  try{expect(root.querySelectorAll('.portal-choice').length).toBe(2);expect(root.querySelector('h1')?.textContent).toContain('Enhorabuena');root.querySelector<HTMLButtonElement>('[data-portal-library]')!.click();expect(library).toHaveBeenCalledTimes(1);expect(root.querySelector<HTMLElement>('.portal-screen')!.hidden).toBeTrue();}finally{view.destroy();}
 });
});
