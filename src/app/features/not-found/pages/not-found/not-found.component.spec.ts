import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideLocationMocks } from '@angular/common/testing';

import {
  provideRouter,
  Router,
  RouterLink,
} from '@angular/router';

import { MatButtonModule } from '@angular/material/button';

import { NotFoundComponent } from './not-found.component';

describe('NotFoundComponent', () => {
  let fixture: ComponentFixture<NotFoundComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        NotFoundComponent,
      ],
      imports: [
        RouterLink,
        MatButtonModule,
      ],
      providers: [
        provideRouter([
          {
            path: 'transfers/schedule',
            component: NotFoundComponent,
          },
        ]),
        provideLocationMocks(),
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(
      NotFoundComponent,
    );

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  });

  it('deve criar a página não encontrada', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar o código 404', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('.error-code')?.textContent,
    ).toContain('404');
  });

  it('deve apresentar o título da página', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('h1')?.textContent,
    ).toContain('Página não encontrada');
  });

  it('deve disponibilizar retorno ao início', () => {
    const link: DebugElement =
      fixture.debugElement.query(
        By.directive(RouterLink),
      );

    expect(link).not.toBeNull();

    const directive: RouterLink =
      link.injector.get(RouterLink);

    const urlTree = directive.urlTree;

    expect(urlTree).not.toBeNull();

    if (!urlTree) {
      throw new Error(
        'O link de retorno ao início não possui URL.',
      );
    }

    expect(router.serializeUrl(urlTree))
      .toBe('/transfers/schedule');

    const element: HTMLElement = link.nativeElement;

    expect(element.textContent)
      .toContain('Voltar ao início');
  });
});
