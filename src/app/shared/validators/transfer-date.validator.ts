import {
    AbstractControl,
    ValidationErrors,
    ValidatorFn,
} from '@angular/forms';

import {
    DateService,
} from '../services/date.service';

export const MAX_TRANSFER_ADVANCE_DAYS = 50;

export function transferDateValidator(
    dateService: DateService,
    todayProvider: () => string = () => dateService.today(),
): ValidatorFn {

    return (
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

        if (!dateService.isValidIsoDate(value)) {

            return {
                invalidTransferDate: true,
            };
        }

        const today = todayProvider();

        const days = dateService.daysBetween(
            today,
            value,
        );

        if (days < 0) {

            return {
                transferDateInPast: true,
            };
        }

        if (days > MAX_TRANSFER_ADVANCE_DAYS) {

            return {
                feeNotApplicable: {
                    maximumDays: MAX_TRANSFER_ADVANCE_DAYS,
                    actualDays: days,
                },
            };
        }

        return null;
    };
}
