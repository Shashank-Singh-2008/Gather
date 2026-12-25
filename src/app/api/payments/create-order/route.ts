import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const amount = Number(body.amount || 0);
    if (amount <= 0) {
      return NextResponse.json({ success: false, message: 'Valid payment amount is required.' }, { status: 400 });
    }

    const currency = body.currency || 'INR';
    const orderId = `order_${Math.random().toString(36).substring(2, 14)}`;

    return NextResponse.json({
      success: true,
      data: {
        orderId,
        amount,
        amountInPaise: Math.round(amount * 100),
        currency,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_sampleKey123',
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Failed to create payment order' }, { status: 500 });
  }
}
