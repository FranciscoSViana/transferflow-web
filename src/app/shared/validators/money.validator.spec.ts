import {
    FormControl,
    ValidatorFn,
    Validators,
} from '@angular/forms';

import { MoneyValidator } from './money.validator';

import {
    MoneyService,
} from '../services/money.service';

describe('MoneyValidator', () => {

    let validator: ValidatorFn;

    beforeEach(() => {

        validator = MoneyValidator.transferAmount(
            new MoneyService(),
        );
    });

    it.each([
        '0,01',
        '1',
        '1,00',
        '1.000,50',
        '99.999.999.999.999.999,99',
    ])(
        'deve aceitar valor válido: %s',
        (value: string) => {

            const control = new FormControl(value);

            expect(validator(control)).toBeNull();
        },
    );

    it.each([
        '0',
        '0,00',
        '-1,00',
        '1,001',
        'abc',
        '100.000.000.000.000.000,00',
        '1.23',
        ' ',
    ])(
        'deve rejeitar valor inválido: %s',
        (value: string) => {

            const control = new FormControl(value);

            expect(validator(control)).toEqual({
                invalidMoney: true,
            });
        },
    );

    it('deve rejeitar valores do tipo number', () => {

        const control = new FormControl(100);

        expect(validator(control)).toEqual({
            invalidMoney: true,
        });
    });

    it('deve permitir campo vazio', () => {

        const control = new FormControl('');

        expect(validator(control)).toBeNull();
    });

    it('deve permitir campo nulo', () => {

        const control = new FormControl(null);

        expect(validator(control)).toBeNull();
    });

    it('deve funcionar com Validators.required', () => {

        const control = new FormControl(
            '',
            [
                Validators.required,
                validator,
            ],
        );

        expect(control.hasError('required'))
            .toBe(true);

        expect(control.hasError('invalidMoney'))
            .toBe(false);
    });
});
