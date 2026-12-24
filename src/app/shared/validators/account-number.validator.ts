import {
    AbstractControl,
    ValidationErrors,
    ValidatorFn,
} from '@angular/forms';

export const accountNumberValidator: ValidatorFn = (
    control: AbstractControl,
): ValidationErrors | null => {

    const value: unknown = control.value;

    if (
        value === null ||
        value === undefined ||
        value === ''
    ) {

        return null;
    }

    if (
        typeof value !== 'string' ||
        !/^[0-9]{10}$/.test(value)
    ) {

        return {
            invalidAccountNumber: true,
        };
    }

    return null;
};
