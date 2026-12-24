import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app.component';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        AppComponent,
      ],
      imports: [
        RouterModule,
      ],
      providers: [
        provideRouter([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
  });

  it('deve criar o componente raiz', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve disponibilizar o outlet principal', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('router-outlet'),
    ).not.toBeNull();
  });
});
