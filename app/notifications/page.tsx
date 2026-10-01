'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { InAppNotification } from '@/lib/types';
import { Bell, Check, ArrowRight, Ticket, Trophy, Info } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);

  useEffect(() => {
    async function loadNotifications() {
      try {
        const { notificationsApi } = await import('@/lib/api');
        const apiNotifs = await notificationsApi.getNotifications();
        if (apiNotifs && apiNotifs.data && apiNotifs.data.length > 0) {
          setNotifications(apiNotifs.data);
          return;
        }
      } catch (err) {
        console.warn('API error, falling back to local notifications:', err);
      }
      setNotifications(db.getNotifications());
    }
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const { notificationsApi } = await import('@/lib/api');
      await notificationsApi.markAllRead();
    } catch (err) {
      console.warn('API mark all read error:', err);
    }
    db.markNotificationsAsRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '720px' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>NOTIFICATION CENTER</div>
            <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
              Notifications<span className="gather-dot" />
            </h1>
          </div>

          <button
            onClick={handleMarkAllRead}
            className="btn btn-secondary btn-sm"
          >
            <Check size={14} /> Mark all as read
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className="gather-card"
              style={{
                padding: '20px',
                borderLeft: notif.read ? '1px solid var(--border)' : '4px solid var(--accent-primary)',
                backgroundColor: notif.read ? 'var(--white)' : 'var(--bg-unread)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {notif.type === 'TICKET' ? <Ticket size={16} /> : notif.type === 'HACKATHON' ? <Trophy size={16} /> : <Info size={16} />}
                  <span style={{ fontWeight: 700, fontSize: '1rem' }}>{notif.title}</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{notif.createdAt}</span>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '14px' }}>
                {notif.message}
              </p>

              {notif.actionUrl && (
                <a
                  href={notif.actionUrl}
                  className="btn btn-secondary btn-sm"
                  style={{ alignSelf: 'flex-start' }}
                >
                  View Details <ArrowRight size={13} />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
