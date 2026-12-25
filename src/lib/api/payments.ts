import { ApiClient } from './client';

export const paymentsApi = {
  async createOrder(params: { amount: number; eventId?: string; ticketTierId?: string; currency?: string }) {
    return ApiClient.post('/payments/create-order', params);
  },

  async verifyPayment(params: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    eventId?: string;
    ticketTierId?: string;
  }) {
    return ApiClient.post('/payments/verify', params);
  },
};
