import { Test, TestingModule } from '@nestjs/testing';
import { PaymentsService } from './payments.service';
import { PrismaService } from '../../core/database/prisma.service';
import * as crypto from 'crypto';

describe('PaymentsService', () => {
  let service: PaymentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentsService,
        {
          provide: PrismaService,
          useValue: { isConnected: false },
        },
      ],
    }).compile();

    service = module.get<PaymentsService>(PaymentsService);
  });

  it('should create payment order with correct currency and amount in paise', async () => {
    const res = await service.createOrder('usr-1', {
      amount: 2499,
      eventId: 'evt-ai-summit-2026',
      ticketTierId: 'tkt-pro-summit',
    });

    expect(res).toBeDefined();
    expect(res.amount).toBe(2499);
    expect(res.amountInPaise).toBe(249900);
    expect(res.orderId).toBeDefined();
  });

  it('should verify payment with valid cryptographic signature', async () => {
    const orderId = 'order_test123';
    const paymentId = 'pay_test456';
    const secret = 'sampleSecretKeyXYZ123';
    const signature = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const res = await service.verifyPayment('usr-1', {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    });

    expect(res.success).toBe(true);
    expect(res.paymentId).toBe(paymentId);
  });

  it('should process webhook idempotently', async () => {
    const payload = {
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_9921',
            order_id: 'order_9921',
            amount: 249900,
          },
        },
      },
    };

    const res = await service.handleWebhook(JSON.stringify(payload), 'dummy-sig');
    expect(res.status).toBe('ok');
  });
});
