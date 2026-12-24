import {
    DecimalRate,
    MoneyAmount,
} from '../../../shared/models/money.model';

export interface TransferFeeSimulationResponse {

    readonly transferAmount: MoneyAmount;

    readonly feeAmount: MoneyAmount;

    readonly totalAmount: MoneyAmount;

    readonly fixedFee: MoneyAmount;

    readonly percentageRate: DecimalRate;

    readonly daysInAdvance: number;

    readonly transferDate: string;

    readonly scheduleDate: string;
}
