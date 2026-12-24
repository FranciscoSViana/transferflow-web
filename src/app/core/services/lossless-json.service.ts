import { Injectable } from '@angular/core';

import {
    LosslessNumber,
    parse,
    stringify,
} from 'lossless-json';

@Injectable({
    providedIn: 'root',
})
export class LosslessJsonService {

    parse(content: string): unknown {

        return parse(content);
    }

    stringify(value: unknown): string {

        const result = stringify(value);

        if (typeof result !== 'string') {
            throw new Error(
                'Não foi possível serializar o conteúdo JSON.',
            );
        }

        return result;
    }

    createNumber(value: string): LosslessNumber {

        if (
            typeof value !== 'string' ||
            !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)
        ) {
            throw new Error(
                'Representação decimal inválida.',
            );
        }

        return new LosslessNumber(value);
    }

    readDecimal(value: unknown): string {

        if (!(value instanceof LosslessNumber)) {
            throw new Error(
                'Era esperado um número JSON decimal.',
            );
        }

        const decimal = value.toString();

        if (!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(decimal)) {
            throw new Error(
                'Representação decimal inválida.',
            );
        }

        return decimal;
    }

    readInteger(value: unknown): number {

        const decimal = this.readDecimal(value);

        if (!/^\d+$/.test(decimal)) {
            throw new Error(
                'Era esperado um número inteiro.',
            );
        }

        const integer = Number(decimal);

        if (!Number.isSafeInteger(integer)) {
            throw new Error(
                'Número inteiro fora do intervalo seguro.',
            );
        }

        return integer;
    }

    readString(value: unknown): string {

        if (typeof value !== 'string') {
            throw new Error(
                'Era esperado um valor textual.',
            );
        }

        return value;
    }

    readObject(
        value: unknown,
    ): Record<string, unknown> {

        if (
            value === null ||
            typeof value !== 'object' ||
            Array.isArray(value) ||
            value instanceof LosslessNumber
        ) {
            throw new Error(
                'Era esperado um objeto JSON.',
            );
        }

        return value as Record<string, unknown>;
    }
}
