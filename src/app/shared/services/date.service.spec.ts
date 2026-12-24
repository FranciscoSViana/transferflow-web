import {
    DateService,
} from './date.service';

describe('DateService', () => {

    let service: DateService;

    beforeEach(() => {

        service = new DateService();
    });

    it.each([
        ['2026-12-24T02:59:59Z', '2026-12-23'],
        ['2026-12-24T03:00:00Z', '2026-12-24'],
        ['2026-12-24T15:00:00Z', '2026-12-24'],
        ['2027-01-01T01:00:00Z', '2026-12-31'],
    ])(
        'deve considerar o fuso de São Paulo: %s',
        (instant, expected) => {

            expect(
                service.today(new Date(instant)),
            ).toBe(expected);
        },
    );

    it.each([
        '2026-12-24',
        '2024-02-29',
        '2027-01-01',
        '2000-02-29',
    ])(
        'deve aceitar data válida: %s',
        value => {

            expect(service.isValidIsoDate(value)).toBe(true);
        },
    );

    it.each([
        '2026-02-29',
        '2026-04-31',
        '2026-13-01',
        '2026-00-01',
        '2026-12-00',
        '2026-1-01',
        '24/12/2026',
        '2026-12-24T00:00:00Z',
        '0000-01-01',
        '',
        null,
        undefined,
        20261224,
    ])(
        'deve rejeitar data inválida: %s',
        value => {

            expect(service.isValidIsoDate(value)).toBe(false);
        },
    );

    it.each([
        ['2026-12-24', 0, '2026-12-24'],
        ['2026-12-31', 1, '2027-01-01'],
        ['2024-02-28', 1, '2024-02-29'],
        ['2024-02-29', 1, '2024-03-01'],
        ['2026-12-24', 50, '2027-02-12'],
        ['2027-01-01', -1, '2026-12-31'],
    ] as const)(
        'deve adicionar dias sem alteração de fuso',
        (date, days, expected) => {

            expect(service.addDays(date, days)).toBe(expected);
        },
    );

    it.each([
        ['2026-12-24', '2026-12-24', 0],
        ['2026-12-24', '2026-12-25', 1],
        ['2026-12-24', '2026-12-23', -1],
        ['2026-12-24', '2027-02-12', 50],
        ['2026-12-24', '2027-02-13', 51],
        ['2024-02-28', '2024-03-01', 2],
    ] as const)(
        'deve calcular diferença entre datas',
        (start, end, expected) => {

            expect(
                service.daysBetween(start, end),
            ).toBe(expected);
        },
    );

    it('deve formatar data brasileira', () => {

        expect(
            service.formatBrazilian('2026-12-24'),
        ).toBe('24/12/2026');
    });

    it('deve converter data do calendário local', () => {

        expect(
            service.fromLocalDate(new Date(2026, 11, 24)),
        ).toBe('2026-12-24');
    });

    it('deve rejeitar referência inválida', () => {

        expect(
            () => service.today(new Date(NaN)),
        ).toThrow(RangeError);
    });

    it('deve rejeitar quantidade fracionária de dias', () => {

        expect(
            () => service.addDays('2026-12-24', 1.5),
        ).toThrow(RangeError);
    });

    it('deve rejeitar data inválida na formatação', () => {

        expect(
            () => service.formatBrazilian('2026-02-30'),
        ).toThrow(RangeError);
    });

    it('deve rejeitar data local inválida', () => {

        expect(
            () => service.fromLocalDate(new Date(NaN)),
        ).toThrow(RangeError);
    });

    it('deve rejeitar data inválida no cálculo', () => {

        expect(
            () => service.daysBetween('invalid', '2026-12-24'),
        ).toThrow(RangeError);
    });
});
