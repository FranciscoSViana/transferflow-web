import {
    AbstractControl,
    ValidationErrors,
    ValidatorFn,
} from '@angular/forms';

import { MoneyService } from '../services/money.service';

export class MoneyValidator {

    static transferAmount(
        moneyService: MoneyService,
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

            if (typeof value !== 'string') {
                return {
                    invalidMoney: true,
                };
            }

            try {

                const normalized =
                    moneyService.parseBrazilian(value);

                if (
                    !moneyService.isValidTransferAmount(
                        normalized,
                    )
                ) {
                    return {
                        invalidMoney: true,
                    };
                }

                return null;

            } catch {

                return {
                    invalidMoney: true,
                };
            }
        };
    }
}
