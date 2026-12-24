import {
    LosslessJsonService,
} from './lossless-json.service';

describe('LosslessJsonService', () => {

    let service: LosslessJsonService;

    beforeEach(() => {
        service = new LosslessJsonService();
    });

    it('deve criar o serviço', () => {
        expect(service).toBeTruthy();
    });

    it('deve serializar número decimal sem aspas', () => {

        const result = service.stringify({
            amount: service.createNumber('1000.50'),
        });

        expect(result).toBe('{"amount":1000.50}');
    });

    it('deve serializar o limite máximo sem perda', () => {

        const result = service.stringify({
            amount: service.createNumber(
                '99999999999999999.99',
            ),
        });

        expect(result).toBe(
            '{"amount":99999999999999999.99}',
        );
    });

    it('deve desserializar valor máximo sem perda', () => {

        const result = service.readObject(
            service.parse(
                '{"amount":99999999999999999.99}',
            ),
        );

        expect(service.readDecimal(result['amount']))
            .toBe('99999999999999999.99');
    });

    it('deve preservar percentual decimal', () => {

        expect(
            service.readDecimal(
                service.parse('0.025'),
            ),
        ).toBe('0.025');
    });

    it('deve converter inteiro seguro', () => {

        expect(
            service.readInteger(service.parse('50')),
        ).toBe(50);
    });

    it('deve rejeitar inteiro inseguro', () => {

        expect(() =>
            service.readInteger(
                service.parse('9007199254740993'),
            ),
        ).toThrow();
    });

    it('deve rejeitar inteiro com casas decimais', () => {

        expect(() =>
            service.readInteger(
                service.parse('1.5'),
            ),
        ).toThrow();
    });

    it('deve rejeitar número JavaScript comum', () => {

        expect(() => service.readDecimal(1000))
            .toThrow();
    });

    it('deve rejeitar decimal recebido como string', () => {

        expect(() => service.readDecimal('1000.50'))
            .toThrow();
    });

    it('deve rejeitar JSON inválido', () => {

        expect(() => service.parse('{invalid'))
            .toThrow();
    });

    it('deve preservar zeros à esquerda em textos', () => {

        expect(
            service.readString(
                service.parse('"0000000001"'),
            ),
        ).toBe('0000000001');
    });

    it('deve rejeitar leitura textual de número', () => {

        expect(() => service.readString(100))
            .toThrow();
    });

    it.each([
        null,
        [],
        'texto',
        100,
    ])(
        'deve rejeitar objeto inválido',
        (value: unknown) => {

            expect(() => service.readObject(value))
                .toThrow();
        },
    );

    it.each([
        '',
        'NaN',
        'Infinity',
        '1e3',
        '01',
        '-1',
    ])(
        'deve rejeitar representação decimal inválida: %s',
        (value: string) => {

            expect(() => service.createNumber(value))
                .toThrow();
        },
    );

    it('deve rejeitar serialização indefinida', () => {

        expect(() => service.stringify(undefined))
            .toThrow();
    });
});
