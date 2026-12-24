import {
    MoneyAmount,
} from '../../../shared/models/money.model';

export interface SimulateTransferFeeRequest {

    readonly transferAmount: MoneyAmount;

    readonly transferDate: string;
}
