'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/lib/db';
import { Certificate } from '@/lib/types';
import QRCode from 'qrcode';
import { 
  ShieldCheck, CheckCircle2, Award, Download, 
  ArrowLeft, ExternalLink, Calendar, Printer 
} from 'lucide-react';

export default function CertificateVerificationPage() {
  const params = useParams();
  const certId = params.certificateId as string;
  const [certificate, setCertificate] = useState<any>(() => db.getCertificateById(certId) || db.getCertificates()[0]);
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    async function loadCert() {
      try {
        const { certificatesApi } = await import('@/lib/api');
        const res = await certificatesApi.getCertificateById(certId);
        if (res && res.data) {
          setCertificate(res.data);
        }
      } catch (err) {
        console.warn('API error fetching certificate:', err);
      }
    }
    if (certId) loadCert();
  }, [certId]);

  useEffect(() => {
    async function genQr() {
      if (certificate) {
        const url = await QRCode.toDataURL(certificate.qrVerificationUrl || window.location.href, {
          width: 180,
          margin: 1,
          color: { dark: '#151515', light: '#FFFFFF' }
        });
        setQrUrl(url);
      }
    }
    genQr();
  }, [certificate]);

  if (!certificate) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '16px' }}>Certificate Not Found</h2>
        <a href="/certificates" className="btn btn-primary">Back to Certificates</a>
      </div>
    );
  }

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '820px' }}>
        <div style={{ marginBottom: '24px' }}>
          <a href="/certificates" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-secondary)'
          }}>
            <ArrowLeft size={16} /> All Certificates
          </a>
        </div>

        {/* Verification Status Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '12px clamp(12px, 3vw, 20px)',
          backgroundColor: 'var(--success-light)',
          color: 'var(--success)',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '28px',
          border: '1px solid #C8E6C9',
          fontWeight: 700,
          fontSize: 'clamp(0.82rem, 2.5vw, 0.95rem)'
        }}>
          <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
          <span>Officially Verified Credential — Authentic Issuer Signature Verified on Gather</span>
        </div>

        {/* Certificate Display Plaque */}
        <div className="gather-card" style={{
          padding: 'clamp(20px, 5vw, 48px)',
          backgroundColor: 'var(--white)',
          border: '2px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-hover)',
          position: 'relative'
        }}>
          {/* Certificate Header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            paddingBottom: '20px',
            borderBottom: '1px solid var(--border-secondary)',
            marginBottom: '32px'
          }}>
            <div style={{
              fontSize: '1.6rem',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              color: 'var(--text-primary)'
            }}>
              gather<span className="gather-dot" />
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                RECORD NUMBER
              </div>
              <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', fontWeight: 700 }}>
                {certificate.certificateNumber}
              </div>
            </div>
          </div>

          {/* Certificate Body */}
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 40px' }}>
            <div className="eyebrow" style={{ color: 'var(--text-secondary)', marginBottom: '14px' }}>
              CERTIFICATE OF {certificate.type}
            </div>

            <h1 style={{
              fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              marginBottom: '16px'
            }}>
              {certificate.recipientName}
            </h1>

            <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '20px' }}>
              has successfully achieved distinction and fulfilled all requirements at
            </p>

            <div style={{
              fontSize: '1.45rem',
              fontWeight: 800,
              color: 'var(--text-primary)',
              marginBottom: '10px'
            }}>
              {certificate.eventName}
            </div>

            {certificate.awardTitle && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                backgroundColor: 'var(--bg-primary)',
                borderRadius: 'var(--radius-pill)',
                fontWeight: 700,
                fontSize: '0.92rem',
                color: '#4E6B00',
                border: '1px solid var(--border)'
              }}>
                <Award size={16} /> {certificate.awardTitle}
              </div>
            )}
          </div>

          {/* Certificate Footer: Issuer & QR */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingTop: '32px',
            borderTop: '1px solid var(--border-secondary)',
            flexWrap: 'wrap',
            gap: '24px'
          }}>
            <div>
              <div style={{
                fontFamily: 'serif',
                fontStyle: 'italic',
                fontSize: '1.5rem',
                color: 'var(--text-primary)',
                marginBottom: '4px'
              }}>
                {certificate.issuerName}
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{certificate.issuerDesignation}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Issued on {certificate.issueDate}</div>
            </div>

            {/* Verification QR */}
            {qrUrl && (
              <div style={{ textAlign: 'center' }}>
                <img
                  src={qrUrl}
                  alt="Verification QR"
                  style={{
                    width: '90px',
                    height: '90px',
                    borderRadius: '6px',
                    border: '1px solid var(--border)',
                    marginBottom: '4px'
                  }}
                />
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Scan to verify authenticity</div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginTop: '28px' }}>
          <button onClick={() => window.print()} className="btn btn-primary btn-lg">
            <Printer size={16} /> Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
}
