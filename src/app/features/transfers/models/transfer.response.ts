import {
    MoneyAmount,
} from '../../../shared/models/money.model';

export interface TransferResponse {

    readonly id: string;

    readonly sourceAccount: string;

    readonly destinationAccount: string;

    readonly transferAmount: MoneyAmount;

    readonly feeAmount: MoneyAmount;

    readonly totalAmount: MoneyAmount;

    readonly transferDate: string;

    readonly scheduleDate: string;
}
