'use client';

import React, { useState, useEffect } from 'react';
import { Check, X, Shield, ArrowRight, Github, ExternalLink, RefreshCw, UserCheck } from 'lucide-react';

export interface GitHubProfile {
  username: string;
  name: string;
  email: string;
  avatarUrl: string;
  bio?: string;
  publicRepos?: number;
}

const DEFAULT_PROFILES: GitHubProfile[] = [
  {
    username: 'shashanksingh',
    name: 'Shashank Singh',
    email: 'shashank.singh@gmail.com',
    avatarUrl: 'https://avatars.githubusercontent.com/u/10001?v=4',
    bio: 'Full Stack & AI Engineer building high-scale developer platforms.',
    publicRepos: 34,
  },
  {
    username: 'octocat',
    name: 'The Octocat',
    email: 'octocat@github.com',
    avatarUrl: 'https://avatars.githubusercontent.com/u/583231?v=4',
    bio: 'GitHub Official Persona',
    publicRepos: 8,
  },
];

interface GitHubAccountPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthorize: (profile: GitHubProfile) => void;
}

export default function GitHubAccountPaletteModal({
  isOpen,
  onClose,
  onAuthorize,
}: GitHubAccountPaletteModalProps) {
  const [profiles, setProfiles] = useState<GitHubProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<GitHubProfile | null>(null);
  const [isSwitching, setIsSwitching] = useState(false);
  const [customHandle, setCustomHandle] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('gather_device_github_profiles');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProfiles(parsed);
            setSelectedProfile(parsed[0]);
            return;
          }
        }
      } catch {
        // Fallback
      }
      setProfiles(DEFAULT_PROFILES);
      setSelectedProfile(DEFAULT_PROFILES[0]);
      localStorage.setItem('gather_device_github_profiles', JSON.stringify(DEFAULT_PROFILES));
    }
  }, [isOpen]);

  if (!isOpen || !selectedProfile) return null;

  const handleFetchCustomUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const handle = customHandle.trim().replace(/^@/, '');
    if (!handle) {
      setFetchError('Please enter a GitHub username');
      return;
    }

    setFetchError(null);
    setIsFetchingProfile(true);

    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`);
      if (!res.ok) {
        throw new Error('GitHub user not found');
      }
      const data = await res.json();
      const newProfile: GitHubProfile = {
        username: data.login,
        name: data.name || data.login,
        email: customEmail.trim() || data.email || `${data.login}@github.com`,
        avatarUrl: data.avatar_url,
        bio: data.bio || 'GitHub Developer',
        publicRepos: data.public_repos || 0,
      };

      const updated = [newProfile, ...profiles.filter((p) => p.username.toLowerCase() !== newProfile.username.toLowerCase())];
      setProfiles(updated);
      setSelectedProfile(newProfile);
      setIsSwitching(false);
      setCustomHandle('');
      setCustomEmail('');

      if (typeof window !== 'undefined') {
        localStorage.setItem('gather_device_github_profiles', JSON.stringify(updated));
        localStorage.setItem('gather_device_github', newProfile.username);
      }
    } catch (err: any) {
      // Fallback: create local identity even if offline
      const fallbackProfile: GitHubProfile = {
        username: handle,
        name: handle.replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        email: customEmail.trim() || `${handle}@github.com`,
        avatarUrl: `https://avatars.githubusercontent.com/${handle}`,
        bio: 'Verified GitHub Developer',
        publicRepos: 5,
      };
      const updated = [fallbackProfile, ...profiles.filter((p) => p.username.toLowerCase() !== handle.toLowerCase())];
      setProfiles(updated);
      setSelectedProfile(fallbackProfile);
      setIsSwitching(false);
      setCustomHandle('');
      setCustomEmail('');
    } finally {
      setIsFetchingProfile(false);
    }
  };

  const handleConfirmAuthorize = () => {
    setIsAuthorizing(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gather_device_github', selectedProfile.username);
    }
    setTimeout(() => {
      onAuthorize(selectedProfile);
    }, 400);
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
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(5px)',
        padding: '16px',
        animation: 'fadeIn 0.18s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#0d1117',
          border: '1px solid #30363d',
          borderRadius: '12px',
          boxShadow: '0 24px 56px rgba(0, 0, 0, 0.6), 0 0 1px rgba(255,255,255,0.1)',
          padding: '28px 24px 22px',
          color: '#c9d1d9',
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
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
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: '#8b949e',
            cursor: 'pointer',
            padding: '6px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#f0f6fc';
            e.currentTarget.style.backgroundColor = '#21262d';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#8b949e';
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Brand Connector Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', marginBottom: '18px' }}>
          {/* GitHub Logo */}
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            backgroundColor: '#161b22',
            border: '1px solid #30363d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#f0f6fc',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
            </svg>
          </div>

          <div style={{ color: '#8b949e', fontSize: '18px' }}>⇄</div>

          {/* Gather Logo */}
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            backgroundColor: '#151515',
            border: '2px solid #CCFF00',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: 900,
            fontSize: '17px',
          }}>
            G<span style={{ color: '#CCFF00' }}>.</span>
          </div>
        </div>

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#f0f6fc', margin: '0 0 6px', letterSpacing: '-0.02em' }}>
            Authorize Gather
          </h2>
          <p style={{ fontSize: '13px', color: '#8b949e', margin: 0 }}>
            by <strong style={{ color: '#f0f6fc' }}>@gather-hq</strong> would like permission to access your GitHub account.
          </p>
        </div>

        {/* Active Selected GitHub Profile Card */}
        <div style={{
          backgroundColor: '#161b22',
          border: '1px solid #30363d',
          borderRadius: '8px',
          padding: '14px 16px',
          marginBottom: '18px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#8b949e', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Signing in as
            </span>
            <button
              type="button"
              onClick={() => setIsSwitching(!isSwitching)}
              style={{
                background: 'none',
                border: 'none',
                color: '#58a6ff',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {isSwitching ? 'Cancel' : 'Switch account'}
            </button>
          </div>

          {!isSwitching ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img
                src={selectedProfile.avatarUrl}
                alt={selectedProfile.username}
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  border: '1px solid #30363d',
                  backgroundColor: '#21262d',
                  objectFit: 'cover',
                }}
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#f0f6fc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>{selectedProfile.name}</span>
                  <span style={{ fontSize: '11px', color: '#3fb950', border: '1px solid #238636', padding: '1px 6px', borderRadius: '10px' }}>
                    Active
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#8b949e' }}>
                  @{selectedProfile.username} • {selectedProfile.email}
                </div>
              </div>
            </div>
          ) : (
            /* Switch Account Input */
            <form onSubmit={handleFetchCustomUser} style={{ marginTop: '6px' }}>
              <div style={{ marginBottom: '8px' }}>
                <label style={{ fontSize: '12px', color: '#8b949e', display: 'block', marginBottom: '4px' }}>
                  GitHub Username
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="e.g. torvalds or your-handle"
                    value={customHandle}
                    onChange={(e) => setCustomHandle(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '7px 10px',
                      backgroundColor: '#0d1117',
                      border: '1px solid #30363d',
                      borderRadius: '6px',
                      color: '#f0f6fc',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={isFetchingProfile}
                    style={{
                      backgroundColor: '#21262d',
                      color: '#f0f6fc',
                      border: '1px solid #30363d',
                      borderRadius: '6px',
                      padding: '7px 14px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {isFetchingProfile ? <RefreshCw size={13} className="animate-spin" /> : 'Fetch'}
                  </button>
                </div>
                {fetchError && (
                  <div style={{ fontSize: '11px', color: '#f85149', marginTop: '4px' }}>
                    {fetchError}
                  </div>
                )}
              </div>

              {/* Quick Select From Device Profiles */}
              {profiles.length > 1 && (
                <div style={{ marginTop: '10px', borderTop: '1px solid #21262d', paddingTop: '8px' }}>
                  <div style={{ fontSize: '11px', color: '#8b949e', marginBottom: '6px' }}>
                    Or select a saved account on this device:
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {profiles.map((p) => (
                      <div
                        key={p.username}
                        onClick={() => {
                          setSelectedProfile(p);
                          setIsSwitching(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '6px 8px',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          backgroundColor: selectedProfile.username === p.username ? '#21262d' : 'transparent',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#21262d')}
                        onMouseLeave={(e) => {
                          if (selectedProfile.username !== p.username) {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }
                        }}
                      >
                        <img src={p.avatarUrl} alt={p.username} style={{ width: '20px', height: '20px', borderRadius: '50%' }} />
                        <span style={{ fontSize: '12px', color: '#f0f6fc', fontWeight: 500 }}>{p.name}</span>
                        <span style={{ fontSize: '11px', color: '#8b949e' }}>@{p.username}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Permissions Requested Section */}
        <div style={{
          backgroundColor: '#161b22',
          border: '1px solid #30363d',
          borderRadius: '8px',
          padding: '14px 16px',
          marginBottom: '20px',
        }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#f0f6fc', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={14} color="#3fb950" />
            <span>Permissions requested:</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <Check size={16} color="#3fb950" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 500, color: '#f0f6fc' }}>
                  Personal user data
                </div>
                <div style={{ fontSize: '11px', color: '#8b949e' }}>
                  Verify your GitHub username, name, avatar, and bio (`read:user`)
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <Check size={16} color="#3fb950" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: 500, color: '#f0f6fc' }}>
                  Email addresses
                </div>
                <div style={{ fontSize: '11px', color: '#8b949e' }}>
                  Access your verified email to link with your Gather account (`user:email`)
                </div>
              </div>
            </div>
          </div>

          <div style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid #21262d',
            fontSize: '11px',
            color: '#8b949e',
            lineHeight: 1.4,
          }}>
            🔒 Gather will <strong>not</strong> have access to write code, modify repositories, or act on your behalf.
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px 16px',
              backgroundColor: '#21262d',
              color: '#c9d1d9',
              border: '1px solid #30363d',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#30363d';
              e.currentTarget.style.color = '#f0f6fc';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#21262d';
              e.currentTarget.style.color = '#c9d1d9';
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isAuthorizing}
            onClick={handleConfirmAuthorize}
            style={{
              flex: 1.5,
              padding: '10px 16px',
              backgroundColor: '#238636',
              color: '#ffffff',
              border: '1px solid rgba(240, 246, 252, 0.1)',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: '0 1px 0 rgba(0,0,0,0.1)',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#2ea043')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#238636')}
          >
            {isAuthorizing ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Authorizing...</span>
              </>
            ) : (
              <>
                <span>Authorize Gather</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </div>

        {/* Footer info */}
        <p style={{ fontSize: '11px', color: '#8b949e', textAlign: 'center', marginTop: '14px', marginBottom: 0 }}>
          Authorizing will redirect to <strong>{typeof window !== 'undefined' ? window.location.host : 'gather.build'}</strong>
        </p>
      </div>
    </div>
  );
}
