import {
    TestBed,
} from '@angular/core/testing';

import {
    MatSnackBar,
} from '@angular/material/snack-bar';

import {
    vi,
} from 'vitest';

import {
    NotificationService,
} from './notification.service';

describe('NotificationService', () => {

    let service: NotificationService;

    const snackBarMock = {

        open: vi.fn(),

        dismiss: vi.fn(),
    };

    beforeEach(() => {

        vi.clearAllMocks();

        TestBed.configureTestingModule({

            providers: [
                {
                    provide: MatSnackBar,
                    useValue: snackBarMock,
                },
            ],
        });

        service = TestBed.inject(
            NotificationService,
        );
    });

    it('deve criar o serviço', () => {

        expect(service).toBeTruthy();
    });

    it('deve apresentar notificação de sucesso', () => {

        service.success('Operação concluída.');

        expect(snackBarMock.open)
            .toHaveBeenCalledWith(

                'Operação concluída.',

                'Fechar',

                expect.objectContaining({

                    duration: 4000,

                    panelClass: [
                        'transferflow-notification',
                        'transferflow-notification-success',
                    ],

                    politeness: 'polite',
                }),
            );
    });

    it('deve apresentar notificação de erro', () => {

        service.error('Operação não concluída.');

        expect(snackBarMock.open)
            .toHaveBeenCalledWith(

                'Operação não concluída.',

                'Fechar',

                expect.objectContaining({

                    duration: 8000,

                    panelClass: [
                        'transferflow-notification',
                        'transferflow-notification-error',
                    ],

                    politeness: 'assertive',
                }),
            );
    });

    it('deve apresentar notificação de alerta', () => {

        service.warning('Verifique os dados.');

        expect(snackBarMock.open)
            .toHaveBeenCalledWith(

                'Verifique os dados.',

                'Fechar',

                expect.objectContaining({

                    duration: 6000,

                    panelClass: [
                        'transferflow-notification',
                        'transferflow-notification-warning',
                    ],
                }),
            );
    });

    it('deve apresentar notificação informativa', () => {

        service.info('Informação disponível.');

        expect(snackBarMock.open)
            .toHaveBeenCalledWith(

                'Informação disponível.',

                'Fechar',

                expect.objectContaining({

                    duration: 4000,

                    panelClass: [
                        'transferflow-notification',
                        'transferflow-notification-info',
                    ],
                }),
            );
    });

    it('deve ignorar mensagens vazias', () => {

        service.info('');

        service.error('   ');

        expect(snackBarMock.open)
            .not.toHaveBeenCalled();
    });

    it('deve remover espaços externos da mensagem', () => {

        service.success('  Concluído.  ');

        expect(snackBarMock.open)
            .toHaveBeenCalledWith(

                'Concluído.',

                'Fechar',

                expect.any(Object),
            );
    });

    it('deve fechar a notificação atual', () => {

        service.dismiss();

        expect(snackBarMock.dismiss)
            .toHaveBeenCalledTimes(1);
    });
});
