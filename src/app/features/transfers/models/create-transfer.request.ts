import {
    MoneyAmount,
} from '../../../shared/models/money.model';

export interface CreateTransferRequest {

    readonly sourceAccount: string;

    readonly destinationAccount: string;

    readonly transferAmount: MoneyAmount;

    readonly transferDate: string;
}