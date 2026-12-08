import { TestBed } from '@angular/core/testing';
import { PauseMenuComponent } from './pause-menu.component';
describe('PauseMenuComponent',()=>{
 beforeEach(async()=>{await TestBed.configureTestingModule({imports:[PauseMenuComponent]}).compileComponents();});
 it('muestra Pausa, continuar y volver al inicio',()=>{const fixture=TestBed.createComponent(PauseMenuComponent);fixture.detectChanges();const host:HTMLElement=fixture.nativeElement,resume=jasmine.createSpy('resume'),exit=jasmine.createSpy('exit');const menu=fixture.componentInstance.connect({onResume:resume,onExit:exit});try{expect(menu.visible).toBeFalse();menu.show();expect(menu.visible).toBeTrue();expect(host.querySelector('h1')?.textContent).toBe('Pausa');host.querySelector<HTMLButtonElement>('[data-pause-resume]')!.click();expect(resume).toHaveBeenCalled();host.querySelector<HTMLButtonElement>('[data-pause-exit]')!.click();expect(exit).toHaveBeenCalled();menu.hide();expect(menu.visible).toBeFalse();}finally{menu.destroy();}});
});
