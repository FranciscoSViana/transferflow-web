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
  TransferStatementComponent,
} from './transfer-statement.component';

describe('TransferStatementComponent', () => {
  let fixture: ComponentFixture<TransferStatementComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        TransferStatementComponent,
      ],
      imports: [
        RouterLink,
        MatButtonModule,
      ],
      providers: [
        provideRouter([
          {
            path: 'transfers/schedule',
            component: TransferStatementComponent,
          },
        ]),
        provideLocationMocks(),
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(
      TransferStatementComponent,
    );

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  });

  it('deve criar a página de extrato', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar o título do extrato', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('h1')?.textContent,
    ).toContain('Extrato de agendamentos');
  });

  it('deve disponibilizar novo agendamento', () => {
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
        'O link de novo agendamento não possui URL.',
      );
    }

    expect(router.serializeUrl(urlTree))
      .toBe('/transfers/schedule');

    const element: HTMLElement = link.nativeElement;

    expect(element.textContent)
      .toContain('Novo agendamento');
  });
});
