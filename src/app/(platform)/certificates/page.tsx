'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { Award, Download, CheckCircle2, ArrowUpRight, ShieldCheck } from 'lucide-react';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([]);

  useEffect(() => {
    async function loadCerts() {
      try {
        const { certificatesApi } = await import('@/lib/api');
        const res = await certificatesApi.getCertificates();
        if (res && res.data && res.data.length > 0) {
          setCertificates(res.data);
          return;
        }
      } catch (err) {
        console.warn('API error, falling back to local certificates:', err);
      }
      setCertificates(db.getCertificates());
    }
    loadCerts();
  }, []);

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '880px' }}>
        <div style={{ marginBottom: '36px' }}>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>CREDENTIALS & ACHIEVEMENTS</div>
          <h1 className="editorial-title" style={{ fontSize: 'clamp(2.4rem, 4vw, 3.4rem)', marginBottom: '14px' }}>
            Digital Certificates<span className="gather-dot" />
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '640px' }}>
            Cryptographically verifiable certificates for event participation, hackathon podium finishes, and keynote talks.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="gather-card"
              style={{
                padding: 'clamp(20px, 4vw, 32px)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '24px'
              }}
            >
              <div style={{ flex: 1, minWidth: 'min(100%, 260px)' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                  <span className="badge badge-lime">
                    <Award size={13} /> {cert.type}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    ID: {cert.certificateNumber}
                  </span>
                </div>

                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '6px' }}>
                  {cert.eventName}
                </h2>

                {cert.awardTitle && (
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#4E6B00', marginBottom: '6px' }}>
                    🏆 {cert.awardTitle}
                  </div>
                )}

                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Issued to <strong>{cert.recipientName}</strong> on {cert.issueDate}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <a
                  href={`/certificates/${cert.id}`}
                  className="btn btn-secondary"
                >
                  Verify Online <ArrowUpRight size={15} />
                </a>
                <button
                  onClick={() => window.print()}
                  className="btn btn-primary"
                >
                  <Download size={15} /> Download PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
