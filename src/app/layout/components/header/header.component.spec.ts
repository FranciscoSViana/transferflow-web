import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideLocationMocks } from '@angular/common/testing';

import {
  provideRouter,
  Router,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';

import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HeaderComponent],
      imports: [
        RouterLink,
        RouterLinkActive,
      ],
      providers: [
        provideRouter([
          {
            path: 'transfers/schedule',
            component: HeaderComponent,
          },
          {
            path: 'transfers/statement',
            component: HeaderComponent,
          },
        ]),
        provideLocationMocks(),
      ],
      errorOnUnknownElements: true,
      errorOnUnknownProperties: true,
    }).compileComponents();

    router = TestBed.inject(Router);

    fixture = TestBed.createComponent(HeaderComponent);

    fixture.detectChanges();

    await fixture.whenStable();

    fixture.detectChanges();
  });

  function getNavigationUrls(): string[] {
    const links: DebugElement[] =
      fixture.debugElement.queryAll(
        By.directive(RouterLink),
      );

    return links
      .filter((link: DebugElement) => {
        const element: HTMLElement = link.nativeElement;

        return element.closest('nav') !== null;
      })
      .map((link: DebugElement) => {
        const directive: RouterLink =
          link.injector.get(RouterLink);

        const urlTree = directive.urlTree;

        return urlTree
          ? router.serializeUrl(urlTree)
          : '';
      });
  }

  it('deve criar o cabeçalho', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve apresentar a marca TransferFlow', () => {
    const element: HTMLElement = fixture.nativeElement;

    expect(
      element.querySelector('.brand-name')?.textContent,
    ).toContain('TransferFlow');
  });

  it('deve apresentar o link de agendamento', () => {
    expect(getNavigationUrls())
      .toContain('/transfers/schedule');
  });

  it('deve apresentar o link do extrato', () => {
    expect(getNavigationUrls())
      .toContain('/transfers/statement');
  });
});
