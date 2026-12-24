import { TestBed } from '@angular/core/testing';

import {
  HttpErrorResponse,
  provideHttpClient,
} from '@angular/common/http';

import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';

import {
  TransferService,
} from './transfer.service';

import {
  CreateTransferRequest,
} from '../models/create-transfer.request';

import {
  TransferResponse,
} from '../models/transfer.response';

import {
  TransferFeeSimulationResponse,
} from '../models/transfer-fee-simulation.response';

describe('TransferService', () => {

  let service: TransferService;

  let httpTestingController: HttpTestingController;

  const endpoint = '/api/v1/transfers';

  const transferId =
    'b37df210-7c90-4d85-80e5-7c5240e8f149';

  const createRequest: CreateTransferRequest = {
    sourceAccount: '0000000001',
    destinationAccount: '0000000002',
    transferAmount: '1000.00',
    transferDate: '2026-12-24',
  };

  const transferResponse: TransferResponse = {
    id: transferId,
    ...createRequest,
    feeAmount: '28.00',
    totalAmount: '1028.00',
    scheduleDate: '2026-12-24',
  };

  const transferJson = `{
    "id":"${transferId}",
    "sourceAccount":"0000000001",
    "destinationAccount":"0000000002",
    "transferAmount":1000.00,
    "feeAmount":28.00,
    "totalAmount":1028.00,
    "transferDate":"2026-12-24",
    "scheduleDate":"2026-12-24"
  }`;

  const simulationResponse: TransferFeeSimulationResponse = {
    transferAmount: '1000.00',
    feeAmount: '28.00',
    totalAmount: '1028.00',
    fixedFee: '3.00',
    percentageRate: '0.025',
    daysInAdvance: 0,
    transferDate: '2026-12-24',
    scheduleDate: '2026-12-24',
  };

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

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(TransferService);

    httpTestingController = TestBed.inject(
      HttpTestingController,
    );
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('deve criar o serviço', () => {
    expect(service).toBeTruthy();
  });

  it('deve agendar uma transferência utilizando POST', () => {

    let result: TransferResponse | undefined;

    service.create(createRequest).subscribe(
      (response: TransferResponse) => {
        result = response;
      },
    );

    const request =
      httpTestingController.expectOne(endpoint);

    expect(request.request.method).toBe('POST');

    expect(request.request.responseType)
      .toBe('text');

    expect(
      request.request.headers.get('Content-Type'),
    ).toBe('application/json');

    expect(request.request.body).toBe(
      '{"sourceAccount":"0000000001",' +
      '"destinationAccount":"0000000002",' +
      '"transferAmount":1000.00,' +
      '"transferDate":"2026-12-24"}',
    );

    request.flush(transferJson, {
      status: 201,
      statusText: 'Created',
    });

    expect(result).toEqual(transferResponse);
  });

  it('deve preservar zeros à esquerda das contas', () => {

    service.create(createRequest).subscribe();

    const request =
      httpTestingController.expectOne(endpoint);

    expect(request.request.body).toContain(
      '"sourceAccount":"0000000001"',
    );

    expect(request.request.body).toContain(
      '"destinationAccount":"0000000002"',
    );

    request.flush(transferJson);
  });

  it('não deve enviar campos calculados pelo servidor', () => {

    const input = {
      ...createRequest,
      feeAmount: '0.00',
      totalAmount: '0.00',
      scheduleDate: '2026-01-01',
    };

    service.create(input).subscribe();

    const request =
      httpTestingController.expectOne(endpoint);

    expect(request.request.body)
      .not.toContain('feeAmount');

    expect(request.request.body)
      .not.toContain('totalAmount');

    expect(request.request.body)
      .not.toContain('scheduleDate');

    request.flush(transferJson);
  });

  it('deve simular uma taxa utilizando POST', () => {

    let result:
      TransferFeeSimulationResponse | undefined;

    service.simulate({
      transferAmount: '1000.00',
      transferDate: '2026-12-24',
    }).subscribe((response) => {
      result = response;
    });

    const request =
      httpTestingController.expectOne(
        `${endpoint}/simulation`,
      );

    expect(request.request.method).toBe('POST');

    expect(request.request.body).toBe(
      '{"transferAmount":1000.00,' +
      '"transferDate":"2026-12-24"}',
    );

    request.flush(simulationJson);

    expect(result).toEqual(simulationResponse);
  });

  it('deve consultar todos os agendamentos', () => {

    let result: readonly TransferResponse[] = [];

    service.findAll().subscribe((response) => {
      result = response;
    });

    const request =
      httpTestingController.expectOne(endpoint);

    expect(request.request.method).toBe('GET');

    request.flush(`[${transferJson}]`);

    expect(result).toEqual([transferResponse]);
  });

  it('deve aceitar um extrato vazio', () => {

    let result:
      readonly TransferResponse[] | undefined;

    service.findAll().subscribe((response) => {
      result = response;
    });

    const request =
      httpTestingController.expectOne(endpoint);

    request.flush('[]');

    expect(result).toEqual([]);
  });

  it('deve consultar transferência pelo identificador', () => {

    let result: TransferResponse | undefined;

    service.findById(transferId)
      .subscribe((response) => {
        result = response;
      });

    const request =
      httpTestingController.expectOne(
        `${endpoint}/${transferId}`,
      );

    expect(request.request.method).toBe('GET');

    request.flush(transferJson);

    expect(result).toEqual(transferResponse);
  });

  it('deve propagar erro de taxa não aplicável', () => {

    let errorStatus: number | undefined;

    service.simulate({
      transferAmount: '1000.00',
      transferDate: '2027-03-01',
    }).subscribe({
      next: () => {
        throw new Error('Era esperado um erro HTTP.');
      },
      error: (error: HttpErrorResponse) => {
        errorStatus = error.status;
      },
    });

    const request =
      httpTestingController.expectOne(
        `${endpoint}/simulation`,
      );

    request.flush(
      '{"code":"FEE_NOT_APPLICABLE"}',
      {
        status: 422,
        statusText: 'Unprocessable Entity',
      },
    );

    expect(errorStatus).toBe(422);
  });

  it('deve propagar erro de transferência não encontrada', () => {

    let errorStatus: number | undefined;

    service.findById(transferId).subscribe({
      next: () => {
        throw new Error('Era esperado um erro HTTP.');
      },
      error: (error: HttpErrorResponse) => {
        errorStatus = error.status;
      },
    });

    const request =
      httpTestingController.expectOne(
        `${endpoint}/${transferId}`,
      );

    request.flush(
      '{"code":"TRANSFER_NOT_FOUND"}',
      {
        status: 404,
        statusText: 'Not Found',
      },
    );

    expect(errorStatus).toBe(404);
  });

  it('deve enviar valor máximo sem perda de precisão', () => {

    service.create({
      ...createRequest,
      transferAmount: '99999999999999999.99',
    }).subscribe();

    const request =
      httpTestingController.expectOne(endpoint);

    expect(request.request.body).toContain(
      '"transferAmount":99999999999999999.99',
    );

    request.flush(transferJson);
  });

  it('deve receber valor máximo sem perda de precisão', () => {

    let result: TransferResponse | undefined;

    service.findById(transferId)
      .subscribe((response) => {
        result = response;
      });

    const request =
      httpTestingController.expectOne(
        `${endpoint}/${transferId}`,
      );

    request.flush(
      transferJson.replace(
        '"transferAmount":1000.00',
        '"transferAmount":99999999999999999.99',
      ),
    );

    expect(result?.transferAmount)
      .toBe('99999999999999999.99');
  });

  it('deve rejeitar valor inválido antes do envio HTTP', () => {

    let capturedError: unknown;

    service.create({
      ...createRequest,
      transferAmount: '0.00',
    }).subscribe({
      error: (error: unknown) => {
        capturedError = error;
      },
    });

    expect(capturedError).toBeInstanceOf(Error);

    httpTestingController.expectNone(endpoint);
  });

  it('deve propagar erro de resposta JSON inválida', () => {

    let capturedError: unknown;

    service.findAll().subscribe({
      error: (error: unknown) => {
        capturedError = error;
      },
    });

    const request =
      httpTestingController.expectOne(endpoint);

    request.flush('{invalid');

    expect(capturedError).toBeInstanceOf(Error);
  });

  it('não deve repetir automaticamente uma criação com falha', () => {

    let errorStatus: number | undefined;

    service.create(createRequest).subscribe({
      error: (error: HttpErrorResponse) => {
        errorStatus = error.status;
      },
    });

    const request =
      httpTestingController.expectOne(endpoint);

    request.flush(
      '{"code":"INTERNAL_SERVER_ERROR"}',
      {
        status: 500,
        statusText: 'Internal Server Error',
      },
    );

    expect(errorStatus).toBe(500);

    httpTestingController.expectNone(endpoint);
  });
});
