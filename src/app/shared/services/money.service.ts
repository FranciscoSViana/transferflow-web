import { Injectable } from '@angular/core';

import {
    MoneyAmount,
    MONEY_MAX_INTEGER_DIGITS,
} from '../models/money.model';

@Injectable({
    providedIn: 'root',
})
export class MoneyService {

    private readonly decimalPattern: RegExp =
        /^\d+(?:\.\d{1,2})?$/;

    private readonly brazilianPattern: RegExp =
        /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/;

    normalize(value: string): MoneyAmount {

        if (
            typeof value !== 'string' ||
            !this.decimalPattern.test(value)
        ) {
            throw new Error('Valor monetário inválido.');
        }

        const [integerPart, decimalPart = ''] =
            value.split('.');

        const normalizedInteger =
            integerPart.replace(/^0+(?=\d)/, '');

        const normalizedDecimal =
            decimalPart.padEnd(2, '0');

        return `${normalizedInteger}.${normalizedDecimal}`;
    }

    parseBrazilian(value: string): MoneyAmount {

        if (typeof value !== 'string') {
            throw new Error('Valor monetário inválido.');
        }

        const sanitizedValue = value.trim();

        if (!this.brazilianPattern.test(sanitizedValue)) {
            throw new Error(
                'Informe um valor monetário válido.',
            );
        }

        return this.normalize(
            sanitizedValue
                .replaceAll('.', '')
                .replace(',', '.'),
        );
    }

    isValidTransferAmount(value: string): boolean {

        try {

            const normalized = this.normalize(value);

            const integerPart = normalized.split('.')[0];

            return (
                integerPart.length <= MONEY_MAX_INTEGER_DIGITS &&
                this.toMinorUnits(normalized) > 0n
            );

        } catch {

            return false;
        }
    }

    toMinorUnits(value: MoneyAmount): bigint {

        const normalized = this.normalize(value);

        return BigInt(
            normalized.replace('.', ''),
        );
    }

    fromMinorUnits(value: bigint): MoneyAmount {

        if (value < 0n) {
            throw new Error(
                'O valor monetário não pode ser negativo.',
            );
        }

        const integerPart = value / 100n;

        const decimalPart = (value % 100n)
            .toString()
            .padStart(2, '0');

        return `${integerPart}.${decimalPart}`;
    }

    compare(
        first: MoneyAmount,
        second: MoneyAmount,
    ): number {

        const firstValue = this.toMinorUnits(first);

        const secondValue = this.toMinorUnits(second);

        if (firstValue < secondValue) {
            return -1;
        }

        if (firstValue > secondValue) {
            return 1;
        }

        return 0;
    }

    formatCurrency(value: MoneyAmount): string {

        const normalized = this.normalize(value);

        const [integerPart, decimalPart] =
            normalized.split('.');

        const firstGroupLength =
            integerPart.length % 3 || 3;

        const groups: string[] = [
            integerPart.slice(0, firstGroupLength),
        ];

        for (
            let offset = firstGroupLength;
            offset < integerPart.length;
            offset += 3
        ) {
            groups.push(
                integerPart.slice(offset, offset + 3),
            );
        }

        const formattedInteger = groups.join('.');

        return `R$ ${formattedInteger},${decimalPart}`;
    }
}
