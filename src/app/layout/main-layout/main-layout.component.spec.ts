import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LayoutModule } from '../layout.module';
import { MainLayoutComponent } from './main-layout.component';

describe('MainLayoutComponent', () => {
  let fixture: ComponentFixture<MainLayoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LayoutModule],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MainLayoutComponent);
    fixture.detectChanges();
  });

  it('deve criar o layout principal', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar o cabeçalho', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('app-header')).not.toBeNull();
  });

  it('deve apresentar a área de conteúdo', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('main router-outlet'),
    ).not.toBeNull();
  });

  it('deve apresentar o rodapé', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('app-footer')).not.toBeNull();
  });

  it('deve disponibilizar navegação acessível', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('a[href="#main-content"]'),
    ).not.toBeNull();
  });
});
