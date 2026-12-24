import {
    AbstractControl,
    ValidationErrors,
    ValidatorFn,
} from '@angular/forms';

export function differentAccountsValidator(
    sourceField = 'sourceAccount',
    destinationField = 'destinationAccount',
): ValidatorFn {

    return (
        control: AbstractControl,
    ): ValidationErrors | null => {

        const source: unknown =
            control.get(sourceField)?.value;

        const destination: unknown =
            control.get(destinationField)?.value;

        if (
            typeof source !== 'string' ||
            typeof destination !== 'string' ||
            !/^[0-9]{10}$/.test(source) ||
            !/^[0-9]{10}$/.test(destination)
        ) {

            return null;
        }

        return source === destination
            ? { sameAccounts: true }
            : null;
    };
}
