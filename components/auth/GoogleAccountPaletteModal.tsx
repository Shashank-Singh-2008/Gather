'use client';

import React, { useState, useEffect } from 'react';
import { User, Plus, Check, X, Trash2 } from 'lucide-react';

export interface DeviceGmailAccount {
  name: string;
  email: string;
  avatarBg: string;
  avatarText: string;
  status?: string;
}

const DEFAULT_ACCOUNTS: DeviceGmailAccount[] = [
  {
    name: 'Shashank Singh',
    email: 'shashank.singh@gmail.com',
    avatarBg: '#1a73e8',
    avatarText: 'S',
    status: 'Signed in',
  },
  {
    name: 'Nainsy Official',
    email: 'nainsyofficial35@gmail.com',
    avatarBg: '#0f9d58',
    avatarText: 'N',
    status: 'Signed in',
  },
];

interface GoogleAccountPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAccount: (email: string, name: string) => void;
}

export default function GoogleAccountPaletteModal({
  isOpen,
  onClose,
  onSelectAccount,
}: GoogleAccountPaletteModalProps) {
  const [accounts, setAccounts] = useState<DeviceGmailAccount[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [isManaging, setIsManaging] = useState(false);

  // Load device accounts from localStorage or initialize with defaults
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('gather_device_gmail_list');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAccounts(parsed);
            return;
          }
        }
      } catch (e) {
        // Fallback to default
      }
      setAccounts(DEFAULT_ACCOUNTS);
      localStorage.setItem('gather_device_gmail_list', JSON.stringify(DEFAULT_ACCOUNTS));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelect = (account: DeviceGmailAccount) => {
    // Record as last active
    if (typeof window !== 'undefined') {
      localStorage.setItem('gather_device_gmail', account.email);
    }
    onSelectAccount(account.email, account.name);
  };

  const handleAddNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const email = newEmail.trim();
    if (!email || !email.includes('@')) {
      setAddError('Please enter a valid Gmail address.');
      return;
    }

    const name = newName.trim() || email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const colors = ['#1a73e8', '#0f9d58', '#e37400', '#a142f4', '#d93025'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newAcc: DeviceGmailAccount = {
      name,
      email,
      avatarBg: randomColor,
      avatarText: name.charAt(0).toUpperCase() || 'U',
      status: 'Signed in',
    };

    const updated = [newAcc, ...accounts.filter((a) => a.email.toLowerCase() !== email.toLowerCase())];
    setAccounts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gather_device_gmail_list', JSON.stringify(updated));
      localStorage.setItem('gather_device_gmail', email);
    }

    setShowAddForm(false);
    setNewEmail('');
    setNewName('');
    onSelectAccount(newAcc.email, newAcc.name);
  };

  const handleRemoveAccount = (emailToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = accounts.filter((a) => a.email !== emailToRemove);
    setAccounts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gather_device_gmail_list', JSON.stringify(updated));
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        padding: '16px',
        animation: 'fadeIn 0.18s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '430px',
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 20px 48px rgba(0, 0, 0, 0.28), 0 0 1px rgba(0,0,0,0.2)',
          padding: '32px 28px 24px',
          color: '#202124',
          fontFamily: "'Roboto', 'Segoe UI', Arial, sans-serif",
          position: 'relative',
          boxSizing: 'border-box',
          overflow: 'hidden',
          animation: 'scaleUp 0.18s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            color: '#5f6368',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f1f3f4')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" style={{ marginBottom: '12px' }}>
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
          </svg>
          <h2 style={{ fontSize: '22px', fontWeight: 500, margin: '0 0 6px', color: '#202124' }}>
            Choose an account
          </h2>
          <p style={{ fontSize: '14px', color: '#5f6368', margin: 0 }}>
            to continue to <strong style={{ color: '#202124' }}>Gather</strong>
          </p>
        </div>

        {/* Device Accounts List */}
        <div style={{
          borderTop: '1px solid #e0e0e0',
          borderBottom: '1px solid #e0e0e0',
          maxHeight: '260px',
          overflowY: 'auto',
          margin: '0 -28px 18px',
          padding: '4px 0',
        }}>
          {accounts.map((acc) => (
            <div
              key={acc.email}
              onClick={() => handleSelect(acc)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 28px',
                cursor: 'pointer',
                transition: 'background-color 0.15s ease',
                position: 'relative',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8f9fa')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              {/* Account Avatar */}
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: acc.avatarBg,
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: '16px',
                  flexShrink: 0,
                }}
              >
                {acc.avatarText}
              </div>

              {/* Account Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: 500,
                  color: '#202124',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {acc.name}
                </div>
                <div style={{
                  fontSize: '12px',
                  color: '#5f6368',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {acc.email}
                </div>
              </div>

              {/* Status Badge or Delete in manage mode */}
              {isManaging ? (
                <button
                  type="button"
                  onClick={(e) => handleRemoveAccount(acc.email, e)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#d93025',
                    cursor: 'pointer',
                    padding: '4px',
                  }}
                  title="Remove account from device list"
                >
                  <Trash2 size={16} />
                </button>
              ) : (
                <div style={{
                  fontSize: '11px',
                  color: '#137333',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  flexShrink: 0,
                }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#137333' }} />
                  Signed in
                </div>
              )}
            </div>
          ))}

          {/* Use another account row */}
          {!showAddForm ? (
            <div
              onClick={() => setShowAddForm(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                padding: '12px 28px',
                cursor: 'pointer',
                transition: 'background-color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8f9fa')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  border: '1px solid #dadce0',
                  color: '#5f6368',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <User size={18} />
              </div>
              <div style={{ fontSize: '14px', fontWeight: 500, color: '#1a73e8' }}>
                Use another account
              </div>
            </div>
          ) : (
            /* Add Account Inline Form */
            <div style={{ padding: '16px 28px', backgroundColor: '#f8f9fa' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#5f6368', marginBottom: '8px' }}>
                SIGN IN WITH ANOTHER GMAIL
              </div>
              <form onSubmit={handleAddNewAccount} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <input
                  type="email"
                  placeholder="name@gmail.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '4px',
                    border: '1px solid #dadce0',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                  autoFocus
                  required
                />
                <input
                  type="text"
                  placeholder="Your Name (optional)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '4px',
                    border: '1px solid #dadce0',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
                {addError && (
                  <div style={{ fontSize: '11px', color: '#d93025' }}>{addError}</div>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '12px',
                      color: '#5f6368',
                      cursor: 'pointer',
                      padding: '6px 10px',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: '#1a73e8',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: '6px 14px',
                    }}
                  >
                    Add & Sign In
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Bottom Actions & Legal */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <button
            type="button"
            onClick={() => setIsManaging(!isManaging)}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '12px',
              color: '#5f6368',
              cursor: 'pointer',
              padding: 0,
              textDecoration: 'underline',
            }}
          >
            {isManaging ? 'Done Managing' : 'Manage device accounts'}
          </button>
        </div>

        <p style={{ fontSize: '12px', color: '#5f6368', lineHeight: 1.45, margin: 0 }}>
          To continue, Google will share your name, email address, language preference, and profile picture with Gather.
        </p>
      </div>
    </div>
  );
}
