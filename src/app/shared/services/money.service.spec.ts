import { MoneyService } from './money.service';

describe('MoneyService', () => {

    let service: MoneyService;

    beforeEach(() => {
        service = new MoneyService();
    });

    it('deve criar o serviço', () => {
        expect(service).toBeTruthy();
    });

    it.each([
        ['1', '1.00'],
        ['1.2', '1.20'],
        ['1.23', '1.23'],
        ['0001.23', '1.23'],
        ['0', '0.00'],
        ['0.01', '0.01'],
        [
            '99999999999999999.99',
            '99999999999999999.99',
        ],
    ])(
        'deve normalizar %s para %s',
        (input: string, expected: string) => {

            expect(service.normalize(input))
                .toBe(expected);
        },
    );

    it.each([
        '',
        '-1',
        '1.234',
        '1,20',
        'NaN',
        'Infinity',
        '1e3',
        'abc',
        '1.',
    ])(
        'deve rejeitar decimal inválido: %s',
        (input: string) => {

            expect(() => service.normalize(input))
                .toThrow();
        },
    );

    it.each([
        ['1', '1.00'],
        ['1,2', '1.20'],
        ['1,23', '1.23'],
        ['1.000,50', '1000.50'],
        ['1000,50', '1000.50'],
        [' 1,50 ', '1.50'],
        [
            '99.999.999.999.999.999,99',
            '99999999999999999.99',
        ],
    ])(
        'deve converter valor brasileiro %s',
        (input: string, expected: string) => {

            expect(service.parseBrazilian(input))
                .toBe(expected);
        },
    );

    it.each([
        '',
        '-1,00',
        '1,234',
        '1.23',
        '12.34,56',
        '1.000.00',
        'R$ 10,00',
    ])(
        'deve rejeitar formato brasileiro inválido: %s',
        (input: string) => {

            expect(() => service.parseBrazilian(input))
                .toThrow();
        },
    );

    it.each([
        '0.01',
        '1.00',
        '1000.50',
        '99999999999999999.99',
    ])(
        'deve aceitar valor de transferência %s',
        (input: string) => {

            expect(service.isValidTransferAmount(input))
                .toBe(true);
        },
    );

    it.each([
        '0.00',
        '-1.00',
        '0.001',
        '100000000000000000.00',
        'abc',
    ])(
        'deve rejeitar valor de transferência %s',
        (input: string) => {

            expect(service.isValidTransferAmount(input))
                .toBe(false);
        },
    );

    it('deve converter valores em centavos exatos', () => {

        expect(service.toMinorUnits('1000.50'))
            .toBe(100050n);
    });

    it('deve preservar o limite máximo em centavos', () => {

        expect(
            service.toMinorUnits('99999999999999999.99'),
        ).toBe(9999999999999999999n);
    });

    it('deve converter centavos em decimal', () => {

        expect(service.fromMinorUnits(100050n))
            .toBe('1000.50');
    });

    it('deve converter zero centavo', () => {

        expect(service.fromMinorUnits(0n))
            .toBe('0.00');
    });

    it('deve rejeitar centavos negativos', () => {

        expect(() => service.fromMinorUnits(-1n))
            .toThrow();
    });

    it('deve comparar valores menores', () => {

        expect(service.compare('1.00', '2.00'))
            .toBe(-1);
    });

    it('deve comparar valores maiores', () => {

        expect(service.compare('2.00', '1.00'))
            .toBe(1);
    });

    it('deve comparar valores equivalentes', () => {

        expect(service.compare('1', '1.00'))
            .toBe(0);
    });

    it.each([
        ['0.00', 'R$ 0,00'],
        ['123.45', 'R$ 123,45'],
        ['123456.78', 'R$ 123.456,78'],
        ['1234567.89', 'R$ 1.234.567,89'],
    ])(
        'deve preservar o agrupamento monetario de %s',
        (input: string, expected: string) => {

            expect(service.formatCurrency(input))
                .toBe(expected);
        },
    );

    it('deve formatar moeda brasileira', () => {

        expect(service.formatCurrency('1000.50'))
            .toBe('R$ 1.000,50');
    });

    it('deve formatar o limite máximo sem arredondar', () => {

        expect(
            service.formatCurrency(
                '99999999999999999.99',
            ),
        ).toBe('R$ 99.999.999.999.999.999,99');
    });

    it('deve formatar total superior ao valor máximo', () => {

        expect(
            service.formatCurrency(
                '108199999999999999.99',
            ),
        ).toBe('R$ 108.199.999.999.999.999,99');
    });
});
