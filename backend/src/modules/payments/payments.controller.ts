import { Controller, Post, Body, Headers, UseGuards, RawBodyRequest, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post('create-order')
  @ApiOperation({ summary: 'Create a Razorpay order for ticket checkout' })
  async createOrder(
    @Body() dto: CreateOrderDto,
    @CurrentUser('id') userId?: string,
  ) {
    const uid = userId || 'usr_shashank';
    return this.paymentsService.createOrder(uid, dto);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify Razorpay cryptographic payment signature' })
  async verifyPayment(
    @Body() dto: VerifyPaymentDto,
    @CurrentUser('id') userId?: string,
  ) {
    const uid = userId || 'usr_shashank';
    return this.paymentsService.verifyPayment(uid, dto);
  }

  @Post('webhook/razorpay')
  @ApiOperation({ summary: 'Handle incoming Razorpay webhook events' })
  async handleWebhook(
    @Headers('x-razorpay-signature') signature: string,
    @Body() body: any,
  ) {
    const rawString = JSON.stringify(body);
    return this.paymentsService.handleWebhook(rawString, signature || '');
  }
}
