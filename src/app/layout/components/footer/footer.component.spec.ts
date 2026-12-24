import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let fixture: ComponentFixture<FooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FooterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
  });

  it('deve criar o rodapé', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar o nome da aplicação', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('TransferFlow');
  });

  it('deve apresentar o ano atual', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain(
      String(new Date().getFullYear()),
    );
  });
});
