import { TestBed } from '@angular/core/testing';

import {
    TransferJsonMapper,
} from './transfer-json.mapper';

import {
    CreateTransferRequest,
} from '../models/create-transfer.request';

describe('TransferJsonMapper', () => {

    let mapper: TransferJsonMapper;

    const request: CreateTransferRequest = {
        sourceAccount: '0000000001',
        destinationAccount: '0000000002',
        transferAmount: '1000.50',
        transferDate: '2026-12-24',
    };

    const transferJson = `{
    "id":"b37df210-7c90-4d85-80e5-7c5240e8f149",
    "sourceAccount":"0000000001",
    "destinationAccount":"0000000002",
    "transferAmount":1000.00,
    "feeAmount":28.00,
    "totalAmount":1028.00,
    "transferDate":"2026-12-24",
    "scheduleDate":"2026-12-24"
  }`;

    const simulationJson = `{
    "transferAmount":1000.00,
    "feeAmount":28.00,
    "totalAmount":1028.00,
    "fixedFee":3.00,
    "percentageRate":0.025,
    "daysInAdvance":0,
    "transferDate":"2026-12-24",
    "scheduleDate":"2026-12-24"
  }`;

    beforeEach(() => {

        TestBed.configureTestingModule({});

        mapper = TestBed.inject(
            TransferJsonMapper,
        );
    });

    it('deve criar o mapper', () => {
        expect(mapper).toBeTruthy();
    });

    it('deve serializar uma transferência', () => {

        expect(mapper.serializeCreate(request))
            .toBe(
                '{"sourceAccount":"0000000001",' +
                '"destinationAccount":"0000000002",' +
                '"transferAmount":1000.50,' +
                '"transferDate":"2026-12-24"}',
            );
    });

    it('deve preservar o limite máximo', () => {

        const result = mapper.serializeCreate({
            ...request,
            transferAmount: '99999999999999999.99',
        });

        expect(result).toContain(
            '"transferAmount":99999999999999999.99',
        );
    });

    it('deve excluir campos controlados pelo servidor', () => {

        const input = {
            ...request,
            feeAmount: '0.00',
            totalAmount: '0.00',
            scheduleDate: '2026-01-01',
        };

        const result = mapper.serializeCreate(input);

        expect(result).not.toContain('feeAmount');

        expect(result).not.toContain('totalAmount');

        expect(result).not.toContain('scheduleDate');
    });

    it('deve serializar uma simulação', () => {

        expect(
            mapper.serializeSimulation({
                transferAmount: '1000.50',
                transferDate: '2026-12-24',
            }),
        ).toBe(
            '{"transferAmount":1000.50,' +
            '"transferDate":"2026-12-24"}',
        );
    });

    it.each([
        '0.00',
        '-1.00',
        '1.001',
        '100000000000000000.00',
    ])(
        'deve rejeitar valor inválido: %s',
        (amount: string) => {

            expect(() =>
                mapper.serializeCreate({
                    ...request,
                    transferAmount: amount,
                }),
            ).toThrow();
        },
    );

    it('deve desserializar uma transferência', () => {

        const result =
            mapper.deserializeTransfer(transferJson);

        expect(result.transferAmount).toBe('1000.00');

        expect(result.feeAmount).toBe('28.00');

        expect(result.totalAmount).toBe('1028.00');

        expect(result.sourceAccount).toBe('0000000001');
    });

    it('deve desserializar um extrato', () => {

        const result = mapper.deserializeTransfers(
            `[${transferJson},${transferJson}]`,
        );

        expect(result).toHaveLength(2);
    });

    it('deve aceitar um extrato vazio', () => {

        expect(mapper.deserializeTransfers('[]'))
            .toEqual([]);
    });

    it('deve rejeitar extrato que não seja uma lista', () => {

        expect(() =>
            mapper.deserializeTransfers('{}'),
        ).toThrow();
    });

    it('deve preservar taxa percentual e prazo', () => {

        const result =
            mapper.deserializeSimulation(simulationJson);

        expect(result.percentageRate).toBe('0.025');

        expect(result.fixedFee).toBe('3.00');

        expect(result.daysInAdvance).toBe(0);
    });

    it('deve preservar valor máximo recebido', () => {

        const content = transferJson.replace(
            '"transferAmount":1000.00',
            '"transferAmount":99999999999999999.99',
        );

        expect(
            mapper.deserializeTransfer(content)
                .transferAmount,
        ).toBe('99999999999999999.99');
    });

    it('deve aceitar total superior ao valor máximo', () => {

        const content = transferJson.replace(
            '"totalAmount":1028.00',
            '"totalAmount":108199999999999999.99',
        );

        expect(
            mapper.deserializeTransfer(content)
                .totalAmount,
        ).toBe('108199999999999999.99');
    });

    it('deve aceitar taxa igual a zero', () => {

        const content = transferJson.replace(
            '"feeAmount":28.00',
            '"feeAmount":0',
        );

        expect(
            mapper.deserializeTransfer(content)
                .feeAmount,
        ).toBe('0.00');
    });

    it('deve rejeitar campo monetário textual', () => {

        const content = transferJson.replace(
            '"feeAmount":28.00',
            '"feeAmount":"28.00"',
        );

        expect(() =>
            mapper.deserializeTransfer(content),
        ).toThrow();
    });

    it('deve rejeitar resposta incompleta', () => {

        expect(() =>
            mapper.deserializeTransfer('{}'),
        ).toThrow();
    });

    it('deve rejeitar prazo superior a cinquenta dias', () => {

        const content = simulationJson.replace(
            '"daysInAdvance":0',
            '"daysInAdvance":51',
        );

        expect(() =>
            mapper.deserializeSimulation(content),
        ).toThrow();
    });
});
