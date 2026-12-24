import {
    FormControl,
    FormGroup,
} from '@angular/forms';

import {
    differentAccountsValidator,
} from './different-accounts.validator';

describe('DifferentAccountsValidator', () => {

    function createForm(
        source: unknown,
        destination: unknown,
    ): FormGroup {

        return new FormGroup({
            sourceAccount: new FormControl(source),
            destinationAccount: new FormControl(destination),
        });
    }

    const validator = differentAccountsValidator();

    it('deve aceitar contas diferentes', () => {

        expect(
            validator(createForm('0000000001', '0000000002')),
        ).toBeNull();
    });

    it('deve rejeitar contas iguais', () => {

        expect(
            validator(createForm('0000000001', '0000000001')),
        ).toEqual({
            sameAccounts: true,
        });
    });

    it.each([
        ['', '0000000001'],
        ['0000000001', ''],
        [null, null],
        ['123', '123'],
        [1234567890, 1234567890],
    ])(
        'deve delegar campos inválidos aos validadores individuais',
        (source, destination) => {

            expect(
                validator(createForm(source, destination)),
            ).toBeNull();
        },
    );

    it('deve aceitar nomes personalizados de campos', () => {

        const form = new FormGroup({
            origin: new FormControl('0000000001'),
            target: new FormControl('0000000001'),
        });

        expect(
            differentAccountsValidator('origin', 'target')(form),
        ).toEqual({
            sameAccounts: true,
        });
    });

    it('não deve sobrescrever erros dos controles', () => {

        const form = createForm(
            '0000000001',
            '0000000001',
        );

        form.get('sourceAccount')?.setErrors({
            serverError: true,
        });

        validator(form);

        expect(
            form.get('sourceAccount')?.errors,
        ).toEqual({
            serverError: true,
        });
    });

    it('deve tratar controles inexistentes', () => {

        expect(
            validator(new FormGroup({})),
        ).toBeNull();
    });
});
