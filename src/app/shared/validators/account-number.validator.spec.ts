import {
    FormControl,
} from '@angular/forms';

import {
    accountNumberValidator,
} from './account-number.validator';

describe('AccountNumberValidator', () => {

    it.each([
        '0000000001',
        '0123456789',
        '1234567890',
        '9999999999',
        '0000000000',
    ])(
        'deve aceitar conta válida: %s',
        value => {

            expect(
                accountNumberValidator(new FormControl(value)),
            ).toBeNull();
        },
    );

    it.each([
        '123456789',
        '12345678901',
        '123456789A',
        '12345-6789',
        ' 1234567890',
        '1234567890 ',
        '12345.6789',
        1234567890,
        true,
        {},
    ])(
        'deve rejeitar conta inválida: %s',
        value => {

            expect(
                accountNumberValidator(new FormControl(value)),
            ).toEqual({
                invalidAccountNumber: true,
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
                accountNumberValidator(new FormControl(value)),
            ).toBeNull();
        },
    );
});
