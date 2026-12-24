import {
    Injectable,
} from '@angular/core';

import {
    MatPaginatorIntl,
} from '@angular/material/paginator';

@Injectable({
    providedIn: 'root',
})
export class PaginatorIntlService extends MatPaginatorIntl {

    override itemsPerPageLabel = 'Itens por página:';

    override nextPageLabel = 'Próxima página';

    override previousPageLabel = 'Página anterior';

    override firstPageLabel = 'Primeira página';

    override lastPageLabel = 'Última página';

    override getRangeLabel = (
        page: number,
        pageSize: number,
        length: number,
    ): string => {

        const total = Math.max(0, length);

        if (total === 0 || pageSize <= 0) {

            return `0 de ${total}`;
        }

        const startIndex = Math.max(0, page) * pageSize;

        if (startIndex >= total) {

            return `0 de ${total}`;
        }

        const endIndex = Math.min(
            startIndex + pageSize,
            total,
        );

        return `${startIndex + 1} – ${endIndex} de ${total}`;
    };
}
