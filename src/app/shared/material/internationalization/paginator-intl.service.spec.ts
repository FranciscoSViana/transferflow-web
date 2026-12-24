import {
    PaginatorIntlService,
} from './paginator-intl.service';

describe('PaginatorIntlService', () => {

    let service: PaginatorIntlService;

    beforeEach(() => {

        service = new PaginatorIntlService();
    });

    it('deve criar o serviço', () => {

        expect(service).toBeTruthy();
    });

    it('deve traduzir os itens por página', () => {

        expect(service.itemsPerPageLabel)
            .toBe('Itens por página:');
    });

    it('deve traduzir a próxima página', () => {

        expect(service.nextPageLabel)
            .toBe('Próxima página');
    });

    it('deve traduzir a página anterior', () => {

        expect(service.previousPageLabel)
            .toBe('Página anterior');
    });

    it('deve traduzir a primeira página', () => {

        expect(service.firstPageLabel)
            .toBe('Primeira página');
    });

    it('deve traduzir a última página', () => {

        expect(service.lastPageLabel)
            .toBe('Última página');
    });

    it.each([
        [0, 10, 0, '0 de 0'],
        [0, 10, 1, '1 – 1 de 1'],
        [0, 10, 10, '1 – 10 de 10'],
        [0, 10, 25, '1 – 10 de 25'],
        [1, 10, 25, '11 – 20 de 25'],
        [2, 10, 25, '21 – 25 de 25'],
        [0, 5, 12, '1 – 5 de 12'],
        [2, 5, 12, '11 – 12 de 12'],
        [0, 0, 25, '0 de 25'],
        [0, 10, -1, '0 de 0'],
        [3, 10, 25, '0 de 25'],
        [-1, 10, 25, '1 – 10 de 25'],
    ] as const)(
        'deve formatar página %s, tamanho %s e total %s',
        (
            page: number,
            pageSize: number,
            length: number,
            expected: string,
        ) => {

            expect(
                service.getRangeLabel(
                    page,
                    pageSize,
                    length,
                ),
            ).toBe(expected);
        },
    );
});
