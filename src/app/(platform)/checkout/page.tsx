'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock, CheckCircle2, AlertCircle
} from 'lucide-react';
import { getSession, UserSession } from '@/lib/auth';
import { eventsApi, paymentsApi, registrationsApi } from '@/lib/api';
import { Event, TicketTier } from '@/lib/types';

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventIdParam = searchParams.get('eventId') || 'evt-ai-summit-2026';
  const tierIdParam = searchParams.get('tierId') || 'tkt-pro-summit';

  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [event, setEvent] = useState<Event | null>(null);
  const [tier, setTier] = useState<TicketTier | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'UPI' | 'NET_BANKING'>('UPI');

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);

    async function loadCheckoutTarget() {
      const res = await eventsApi.getEventById(eventIdParam);
      if (res.success && res.data) {
        setEvent(res.data);
        const matchedTier =
          res.data.ticketTiers?.find((t) => t.id === tierIdParam) ||
          res.data.ticketTiers?.find((t) => t.price > 0) ||
          res.data.ticketTiers?.[0] ||
          null;
        setTier(matchedTier);
      }
    }
    loadCheckoutTarget();

    // Dynamically load Razorpay standard checkout script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [eventIdParam, tierIdParam]);

  const eventTitle = event?.title || 'Global AI Builders Summit 2026';
  const tierName = tier?.name || 'Full Pro Pass';
  const targetEventId = event?.id || eventIdParam;
  const targetTierId = tier?.id || tierIdParam;
  const totalAmount = tier?.price ?? 2499;
  const baseAmount = Math.round(totalAmount / 1.18);
  const gstAmount = totalAmount - baseAmount;

  const finalizeRegistration = async (paymentId: string) => {
    const regRes = await registrationsApi.register({
      eventId: targetEventId,
      ticketTierId: targetTierId,
      userName: currentUser?.name,
      userEmail: currentUser?.email,
      price: totalAmount,
    });

    const ticketId = regRes.data?.ticketId || 'tkt-ai-994827';
    router.push(
      `/payment/success?ticketId=${encodeURIComponent(ticketId)}&txnId=${encodeURIComponent(paymentId)}&event=${encodeURIComponent(eventTitle)}&tier=${encodeURIComponent(tierName)}`
    );
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      router.push(`/login?redirect=${encodeURIComponent(`/checkout?eventId=${targetEventId}&tierId=${targetTierId}`)}`);
      return;
    }

    setErrorMsg(null);
    setIsProcessing(true);

    try {
      const orderRes = await paymentsApi.createOrder({
        amount: totalAmount,
        currency: 'INR',
        eventId: targetEventId,
        ticketTierId: targetTierId,
      });

      if (!orderRes.success) {
        setErrorMsg(orderRes.message || 'Unable to initialize payment order.');
        setIsProcessing(false);
        return;
      }

      const orderData = (orderRes as any)?.data;
      const orderId = orderData?.orderId || `order_${Date.now()}`;
      const razorpayKey = orderData?.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      // Real Razorpay popup checkout if active key configured and SDK loaded
      if (typeof window !== 'undefined' && (window as any).Razorpay && razorpayKey && !razorpayKey.includes('sample')) {
        const options = {
          key: razorpayKey,
          amount: Math.round(totalAmount * 100),
          currency: 'INR',
          name: 'Gather Platform',
          description: `${eventTitle} - ${tierName}`,
          order_id: orderId,
          handler: async function (response: any) {
            const verifyRes = await paymentsApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              eventId: targetEventId,
              ticketTierId: targetTierId,
            });
            if (!verifyRes.success) {
              setErrorMsg(verifyRes.message || 'Payment verification failed.');
              setIsProcessing(false);
              return;
            }
            await finalizeRegistration(response.razorpay_payment_id);
          },
          prefill: {
            name: currentUser.name || 'Attendee',
            email: currentUser.email || 'attendee@gather.build',
          },
          theme: {
            color: '#CCFF00',
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any) {
          setErrorMsg(response?.error?.description || 'Transaction declined');
          setIsProcessing(false);
        });
        rzp.open();
        return;
      }

      // Dev sandbox simulation (1.2s delay for gateway settlement animation)
      await new Promise(r => setTimeout(r, 1200));
      const paymentId = `pay_${Date.now()}`;

      const verifyRes = await paymentsApi.verifyPayment({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: 'sample_verified_sig',
        eventId: targetEventId,
        ticketTierId: targetTierId,
      });

      if (!verifyRes.success) {
        setErrorMsg(verifyRes.message || 'Payment verification failed.');
        return;
      }

      await finalizeRegistration(paymentId);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Verifying checkout authorization...</div>;
  }

  if (!currentUser) {
    const currentCheckoutPath = `/checkout?eventId=${encodeURIComponent(targetEventId)}&tierId=${encodeURIComponent(targetTierId)}`;
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="gather-card" style={{ padding: '48px 36px', textAlign: 'center' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'var(--text-primary)'
            }}>
              <Lock size={26} />
            </div>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>AUTHENTICATION REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Sign In to Complete Checkout
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              Your digital tickets and QR pass will be linked to your Gather account. Please sign in or create an account to proceed.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a
                href={`/login?redirect=${encodeURIComponent(currentCheckoutPath)}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Log In to Continue
              </a>
              <a
                href={`/signup?redirect=${encodeURIComponent(currentCheckoutPath)}`}
                className="btn btn-secondary btn-lg"
                style={{ width: '100%', fontWeight: 600 }}
              >
                Create Account
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        <div style={{ marginBottom: '32px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>SECURE GATEWAY</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            Checkout & Ticketing<span className="gather-dot" />
          </h1>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '24px',
          alignItems: 'start'
        }}>
          {/* Left: Payment Method Form */}
          <form onSubmit={handlePayment} className="gather-card" style={{ padding: 'clamp(20px, 4vw, 32px)' }}>
            <div className="eyebrow" style={{ marginBottom: '14px' }}>SELECT PAYMENT METHOD</div>

            {errorMsg && (
              <div style={{
                padding: '12px 14px',
                backgroundColor: 'var(--danger-light)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '18px'
              }}>
                <AlertCircle size={16} /> {errorMsg}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              {(['UPI', 'CARD', 'NET_BANKING'] as const).map((method) => (
                <div
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    border: paymentMethod === method ? '2px solid var(--text-primary)' : '1px solid var(--border)',
                    backgroundColor: paymentMethod === method ? 'var(--bg-primary)' : 'var(--white)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontWeight: 600,
                    fontSize: '0.9rem'
                  }}
                >
                  <span>{method === 'UPI' ? '⚡ Instant UPI (GPay, PhonePe, Paytm)' : method === 'CARD' ? '💳 Credit or Debit Card' : '🏦 Net Banking'}</span>
                  {paymentMethod === method && <CheckCircle2 size={18} color="#151515" />}
                </div>
              ))}
            </div>

            {paymentMethod === 'UPI' && (
              <div style={{ marginBottom: '24px' }}>
                <label className="form-label">Enter UPI Virtual Payment Address (VPA)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. shashank@okhdfcbank"
                  defaultValue="shashank@gather"
                  required
                />
              </div>
            )}

            {paymentMethod === 'CARD' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
                <div>
                  <label className="form-label">Card Number</label>
                  <input type="text" className="form-input" placeholder="4532 •••• •••• 8812" defaultValue="4532 8901 2345 8812" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="form-label">Expiry MM/YY</label>
                    <input type="text" className="form-input" placeholder="12/28" defaultValue="12/28" />
                  </div>
                  <div>
                    <label className="form-label">CVV</label>
                    <input type="password" className="form-input" placeholder="•••" defaultValue="123" />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isProcessing}
              className="btn btn-accent btn-lg"
              style={{ width: '100%', marginBottom: '14px' }}
            >
              {isProcessing ? 'Processing Payment...' : `🔒 Pay ₹${totalAmount.toLocaleString()} & Get Ticket`}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Lock size={13} /> 256-Bit Encrypted End-to-End Payment Gateway
            </div>
          </form>

          {/* Right: Order Summary */}
          <div className="gather-card" style={{ padding: '28px', backgroundColor: 'var(--bg-primary)' }}>
            <div className="eyebrow" style={{ marginBottom: '12px' }}>ORDER SUMMARY</div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
              {eventTitle}
            </h3>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              {tierName} (1 Ticket)
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Ticket Price</span>
                <span>₹{baseAmount.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>GST (18%)</span>
                <span>₹{gstAmount.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border)', fontWeight: 800, fontSize: '1.1rem' }}>
                <span>Total Due</span>
                <span>₹{totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              ✓ Instant Digital QR pass issued upon approval.<br />
              ✓ Full refund permitted up to 7 days before event.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
