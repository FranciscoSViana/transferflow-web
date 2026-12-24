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

import {
  TransferDetailsComponent,
} from './transfer-details.component';

describe('TransferDetailsComponent', () => {
  let fixture: ComponentFixture<TransferDetailsComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TransferDetailsComponent,
      ],
      imports: [
        RouterLink,
        MatButtonModule,
      ],
      providers: [
        provideRouter([
          {
            path: 'transfers/statement',
            component: TransferDetailsComponent,
          },
        ]),
        provideLocationMocks(),
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(
      TransferDetailsComponent,
    );

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  });

  it('deve criar a página de detalhes', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar o título da página', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('h1')?.textContent,
    ).toContain('Detalhes da transferência');
  });

  it('deve permitir retornar ao extrato', () => {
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
        'O link de retorno ao extrato não possui URL.',
      );
    }

    expect(router.serializeUrl(urlTree))
      .toBe('/transfers/statement');

    const element: HTMLElement = link.nativeElement;

    expect(element.textContent)
      .toContain('Voltar ao extrato');
  });
});
