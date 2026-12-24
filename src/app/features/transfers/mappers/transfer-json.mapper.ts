import {
    Injectable,
    inject,
} from '@angular/core';

import {
    LosslessJsonService,
} from '../../../core/services/lossless-json.service';

import {
    MoneyService,
} from '../../../shared/services/money.service';

import {
    MoneyAmount,
} from '../../../shared/models/money.model';

import {
    CreateTransferRequest,
} from '../models/create-transfer.request';

import {
    SimulateTransferFeeRequest,
} from '../models/simulate-transfer-fee.request';

import {
    TransferResponse,
} from '../models/transfer.response';

import {
    TransferFeeSimulationResponse,
} from '../models/transfer-fee-simulation.response';

@Injectable({
    providedIn: 'root',
})
export class TransferJsonMapper {

    private readonly jsonService: LosslessJsonService =
        inject(LosslessJsonService);

    private readonly moneyService: MoneyService =
        inject(MoneyService);

    serializeCreate(
        request: CreateTransferRequest,
    ): string {

        const amount = this.validateAmount(
            request.transferAmount,
        );

        return this.jsonService.stringify({
            sourceAccount: request.sourceAccount,
            destinationAccount: request.destinationAccount,
            transferAmount:
                this.jsonService.createNumber(amount),
            transferDate: request.transferDate,
        });
    }

    serializeSimulation(
        request: SimulateTransferFeeRequest,
    ): string {

        const amount = this.validateAmount(
            request.transferAmount,
        );

        return this.jsonService.stringify({
            transferAmount:
                this.jsonService.createNumber(amount),
            transferDate: request.transferDate,
        });
    }

    deserializeTransfer(
        content: string,
    ): TransferResponse {

        return this.mapTransfer(
            this.jsonService.parse(content),
        );
    }

    deserializeTransfers(
        content: string,
    ): readonly TransferResponse[] {

        const parsed = this.jsonService.parse(content);

        if (!Array.isArray(parsed)) {
            throw new Error(
                'Resposta de extrato inválida.',
            );
        }

        return parsed.map(
            (item: unknown) => this.mapTransfer(item),
        );
    }

    deserializeSimulation(
        content: string,
    ): TransferFeeSimulationResponse {

        const data = this.jsonService.readObject(
            this.jsonService.parse(content),
        );

        const daysInAdvance =
            this.jsonService.readInteger(
                data['daysInAdvance'],
            );

        if (daysInAdvance < 0 || daysInAdvance > 50) {
            throw new Error(
                'Prazo retornado pelo servidor inválido.',
            );
        }

        return {
            transferAmount:
                this.readMoney(data['transferAmount']),

            feeAmount:
                this.readMoney(data['feeAmount']),

            totalAmount:
                this.readMoney(data['totalAmount']),

            fixedFee:
                this.readMoney(data['fixedFee']),

            percentageRate:
                this.jsonService.readDecimal(
                    data['percentageRate'],
                ),

            daysInAdvance,

            transferDate:
                this.jsonService.readString(
                    data['transferDate'],
                ),

            scheduleDate:
                this.jsonService.readString(
                    data['scheduleDate'],
                ),
        };
    }

    private mapTransfer(
        value: unknown,
    ): TransferResponse {

        const data = this.jsonService.readObject(value);

        return {
            id:
                this.jsonService.readString(data['id']),

            sourceAccount:
                this.jsonService.readString(
                    data['sourceAccount'],
                ),

            destinationAccount:
                this.jsonService.readString(
                    data['destinationAccount'],
                ),

            transferAmount:
                this.readMoney(data['transferAmount']),

            feeAmount:
                this.readMoney(data['feeAmount']),

            totalAmount:
                this.readMoney(data['totalAmount']),

            transferDate:
                this.jsonService.readString(
                    data['transferDate'],
                ),

            scheduleDate:
                this.jsonService.readString(
                    data['scheduleDate'],
                ),
        };
    }

    private readMoney(value: unknown): MoneyAmount {

        return this.moneyService.normalize(
            this.jsonService.readDecimal(value),
        );
    }

    private validateAmount(
        value: MoneyAmount,
    ): MoneyAmount {

        if (
            !this.moneyService.isValidTransferAmount(value)
        ) {
            throw new Error(
                'Valor da transferência inválido.',
            );
        }

        return this.moneyService.normalize(value);
    }
}
