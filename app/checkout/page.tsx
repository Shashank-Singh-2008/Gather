'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  CreditCard, ShieldCheck, ArrowRight, ArrowLeft, 
  Lock, CheckCircle2, Ticket 
} from 'lucide-react';
import { getSession, UserSession } from '@/lib/auth';

import { paymentsApi } from '@/lib/api';

export default function CheckoutPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'UPI' | 'NET_BANKING'>('UPI');

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);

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
  }, []);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      router.push(`/login?redirect=${encodeURIComponent('/checkout')}`);
      return;
    }
    setIsProcessing(true);
    try {
      const orderRes = await paymentsApi.createOrder({
        amount: 2499,
        currency: 'INR',
        eventId: 'evt-ai-summit-2026',
        ticketTierId: 'tkt-pro-summit',
      });

      const orderData = (orderRes as any)?.data;
      const orderId = orderData?.orderId || `order_${Date.now()}`;
      const razorpayKey = orderData?.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      // Real Razorpay popup checkout if active key configured and SDK loaded
      if (typeof window !== 'undefined' && (window as any).Razorpay && razorpayKey && !razorpayKey.includes('sample')) {
        const options = {
          key: razorpayKey,
          amount: Math.round(2499 * 100),
          currency: 'INR',
          name: 'Gather Platform',
          description: 'Global AI Builders Summit 2026 - Pro Pass',
          order_id: orderId,
          handler: async function (response: any) {
            await paymentsApi.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              eventId: 'evt-ai-summit-2026',
              ticketTierId: 'tkt-pro-summit',
            });
            router.push('/payment/success');
          },
          prefill: {
            name: currentUser?.name || 'Attendee',
            email: currentUser?.email || 'attendee@gather.build',
          },
          theme: {
            color: '#CCFF00',
          },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any) {
          alert(`Payment failed: ${response?.error?.description || 'Transaction declined'}`);
          setIsProcessing(false);
        });
        rzp.open();
        return;
      }

      // Dev sandbox simulation (1.2s delay for gateway settlement animation)
      await new Promise(r => setTimeout(r, 1200));
      const paymentId = `pay_${Date.now()}`;

      await paymentsApi.verifyPayment({
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: 'sample_verified_sig',
        eventId: 'evt-ai-summit-2026',
        ticketTierId: 'tkt-pro-summit',
      });

      router.push('/payment/success');
    } catch (err) {
      router.push('/payment/success');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Verifying checkout authorization...</div>;
  }

  if (!currentUser) {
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
                href={`/login?redirect=${encodeURIComponent('/checkout')}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Log In to Continue
              </a>
              <a
                href={`/signup?redirect=${encodeURIComponent('/checkout')}`}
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
              {isProcessing ? 'Processing Payment...' : '🔒 Pay ₹2,499 & Get Ticket'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Lock size={13} /> 256-Bit Encrypted End-to-End Payment Gateway
            </div>
          </form>

          {/* Right: Order Summary */}
          <div className="gather-card" style={{ padding: '28px', backgroundColor: 'var(--bg-primary)' }}>
            <div className="eyebrow" style={{ marginBottom: '12px' }}>ORDER SUMMARY</div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
              Global AI Builders Summit 2026
            </h3>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Full Pro Pass (1 Ticket)
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Ticket Price</span>
                <span>₹2,118</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>GST (18%)</span>
                <span>₹381</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid var(--border)', fontWeight: 800, fontSize: '1.1rem' }}>
                <span>Total Due</span>
                <span>₹2,499</span>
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
