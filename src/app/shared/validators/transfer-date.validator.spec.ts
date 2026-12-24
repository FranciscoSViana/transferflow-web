import {
    FormControl,
    ValidatorFn,
} from '@angular/forms';

import {
    DateService,
} from '../services/date.service';

import {
    transferDateValidator,
} from './transfer-date.validator';

describe('TransferDateValidator', () => {

    let dateService: DateService;

    let validator: ValidatorFn;

    beforeEach(() => {

        dateService = new DateService();

        validator = transferDateValidator(
            dateService,
            () => '2026-12-24',
        );
    });

    it.each([
        0, 1, 10, 11, 20, 21,
        30, 31, 40, 41, 50,
    ])(
        'deve aceitar transferência com antecedência de %s dias',
        days => {

            const value = dateService.addDays(
                '2026-12-24',
                days,
            );

            expect(
                validator(new FormControl(value)),
            ).toBeNull();
        },
    );

    it.each([
        -1,
        -10,
        -365,
    ])(
        'deve rejeitar data anterior: %s dias',
        days => {

            const value = dateService.addDays(
                '2026-12-24',
                days,
            );

            expect(
                validator(new FormControl(value)),
            ).toEqual({
                transferDateInPast: true,
            });
        },
    );

    it.each([
        51,
        60,
        365,
    ])(
        'deve rejeitar prazo sem taxa aplicável: %s',
        days => {

            const value = dateService.addDays(
                '2026-12-24',
                days,
            );

            expect(
                validator(new FormControl(value)),
            ).toEqual({
                feeNotApplicable: {
                    maximumDays: 50,
                    actualDays: days,
                },
            });
        },
    );

    it.each([
        '2026-02-30',
        '24/12/2026',
        'invalid',
        20261224,
        new Date(2026, 11, 24),
    ])(
        'deve rejeitar formato inválido',
        value => {

            expect(
                validator(new FormControl(value)),
            ).toEqual({
                invalidTransferDate: true,
            });
        },
    );

    it.each([
        '',
        null,
        undefined,
    ])(
        'deve delegar campo vazio ao validador obrigatório',
        value => {

            expect(
                validator(new FormControl(value)),
            ).toBeNull();
        },
    );

    it('deve consultar a data atual a cada validação', () => {

        let today = '2026-12-24';

        const dynamicValidator = transferDateValidator(
            dateService,
            () => today,
        );

        const control = new FormControl('2026-12-24');

        expect(dynamicValidator(control)).toBeNull();

        today = '2026-12-25';

        expect(dynamicValidator(control)).toEqual({
            transferDateInPast: true,
        });
    });

    it('deve utilizar a data do serviço por padrão', () => {

        const defaultValidator =
            transferDateValidator(dateService);

        expect(
            defaultValidator(
                new FormControl(dateService.today()),
            ),
        ).toBeNull();
    });
});
