import {
    Injectable,
} from '@angular/core';

import {
    environment,
} from '../../../environments/environment';

@Injectable({
    providedIn: 'root',
})
export class DateService {

    private readonly millisecondsPerDay = 86_400_000;

    private readonly formatter = new Intl.DateTimeFormat(
        'en-CA',
        {
            timeZone: environment.timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        },
    );

    today(reference: Date = new Date()): string {

        if (!Number.isFinite(reference.getTime())) {

            throw new RangeError('Data de referência inválida.');
        }

        const parts = this.formatter.formatToParts(reference);

        const year = parts.find(
            part => part.type === 'year',
        )?.value;

        const month = parts.find(
            part => part.type === 'month',
        )?.value;

        const day = parts.find(
            part => part.type === 'day',
        )?.value;

        return `${year}-${month}-${day}`;
    }

    isValidIsoDate(value: unknown): value is string {

        if (
            typeof value !== 'string' ||
            !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(value) ||
            value.startsWith('0000')
        ) {

            return false;
        }

        const date = new Date(`${value}T00:00:00.000Z`);

        return Number.isFinite(date.getTime()) &&
            date.toISOString().slice(0, 10) === value;
    }

    addDays(value: string, days: number): string {

        const date = this.parseIsoDate(value);

        if (!Number.isSafeInteger(days)) {

            throw new RangeError('Quantidade de dias inválida.');
        }

        date.setUTCDate(date.getUTCDate() + days);

        if (!Number.isFinite(date.getTime())) {

            throw new RangeError('Data resultante inválida.');
        }

        const result = date.toISOString().slice(0, 10);

        if (!this.isValidIsoDate(result)) {

            throw new RangeError('Data resultante inválida.');
        }

        return result;
    }

    daysBetween(start: string, end: string): number {

        const startDate = this.parseIsoDate(start);

        const endDate = this.parseIsoDate(end);

        return (
            endDate.getTime() - startDate.getTime()
        ) / this.millisecondsPerDay;
    }

    formatBrazilian(value: string): string {

        this.parseIsoDate(value);

        const [year, month, day] = value.split('-');

        return `${day}/${month}/${year}`;
    }

    fromLocalDate(value: Date): string {

        if (!Number.isFinite(value.getTime())) {

            throw new RangeError('Data inválida.');
        }

        const year = String(
            value.getFullYear(),
        ).padStart(4, '0');

        const month = String(
            value.getMonth() + 1,
        ).padStart(2, '0');

        const day = String(
            value.getDate(),
        ).padStart(2, '0');

        const result = `${year}-${month}-${day}`;

        this.parseIsoDate(result);

        return result;
    }

    private parseIsoDate(value: string): Date {

        if (!this.isValidIsoDate(value)) {

            throw new RangeError('Data ISO inválida.');
        }

        return new Date(`${value}T00:00:00.000Z`);
    }
}
