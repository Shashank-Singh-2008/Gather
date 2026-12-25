'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Search, Bell, Menu, X, Plus, User, Shield, 
  Calendar, Award, Code, ChevronDown, Check, LogOut,
  LogIn, UserPlus, Compass, Trophy, CreditCard, ChevronRight
} from 'lucide-react';
import { UserRole } from '@/lib/types';
import { setSession } from '@/lib/auth';
import ThemeToggle from '@/components/theme/ThemeToggle';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [authDropdownOpen, setAuthDropdownOpen] = useState(false);

  const authDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: UserRole } | null>(null);
  const [unreadCount, setUnreadCount] = useState(2);

  // Check auth state from localStorage on mount and route change
  useEffect(() => {
    const checkAuth = () => {
      const isAuth = localStorage.getItem('gather_authenticated') === 'true';
      const role = (localStorage.getItem('gather_user_role') as UserRole) || 'PARTICIPANT';
      const name = localStorage.getItem('gather_user_name') || 'Shashank Singh';
      const email = localStorage.getItem('gather_user_email') || 'shashank@gather.build';

      if (isAuth) {
        setIsLoggedIn(true);
        setCurrentUser({ name, email, role });
      } else {
        setIsLoggedIn(false);
        setCurrentUser(null);
      }
    };

    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, [pathname]);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (authDropdownRef.current && !authDropdownRef.current.contains(event.target as Node)) {
        setAuthDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAuthDropdownOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Close menus when route changes
  useEffect(() => {
    setAuthDropdownOpen(false);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is active
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    localStorage.removeItem('gather_authenticated');
    localStorage.removeItem('gather_user_role');
    localStorage.removeItem('gather_user_name');
    localStorage.removeItem('gather_user_email');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setUserDropdownOpen(false);
    setAuthDropdownOpen(false);
    router.push('/login');
  };

  const handleQuickSignIn = (role: UserRole, name: string, email: string, destination: string) => {
    setSession({ name, email, role });
    setIsLoggedIn(true);
    setCurrentUser({ name, email, role });
    setAuthDropdownOpen(false);
    setUserDropdownOpen(false);
    router.push(destination);
  };

  const navLinks = [
    { name: 'Explore', href: '/events', icon: Compass, desc: 'Find conferences, meetups & tech talks' },
    { name: 'Hackathons', href: '/hackathons', icon: Trophy, desc: 'Multi-round sprints & prize pools' },
    { name: 'For Organizers', href: '/organizer/dashboard', icon: Calendar, desc: 'Publish, manage & score events' },
    { name: 'Pricing', href: '/pricing', icon: CreditCard, desc: 'Free & enterprise organizer plans' },
  ];

  return (
    <>
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'var(--header-bg)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border)',
        transition: 'all 0.2s ease'
      }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '68px'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <a href="/" style={{
            fontSize: '1.45rem',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center'
          }}>
            gather<span className="gather-dot" />
          </a>

          {/* Desktop Nav */}
          <nav className="desktop-nav">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <a
                  key={link.name}
                  href={link.href}
                  style={{
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    transition: 'color 0.15s ease',
                    position: 'relative'
                  }}
                >
                  {link.name}
                  {isActive && (
                    <span style={{
                      position: 'absolute',
                      bottom: '-4px',
                      left: 0,
                      right: 0,
                      height: '2px',
                      backgroundColor: 'var(--accent-primary)',
                      borderRadius: '2px'
                    }} />
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Secondary Actions */}
        <div className="nav-actions-container">
          {/* Search Trigger */}
          <a 
            href="/search" 
            title="Search Gather"
            className="nav-icon-btn"
          >
            <Search size={18} className="nav-btn-icon" />
          </a>

          {/* Theme Toggle Button */}
          <ThemeToggle showMenu={true} />

          {/* Case 1: USER IS NOT LOGGED IN -> Person's Icon Unified Authentication Gateway */}
          {!isLoggedIn ? (
            <div style={{ position: 'relative' }} ref={authDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    setAuthDropdownOpen(!authDropdownOpen);
                    setUserDropdownOpen(false);
                  }}
                  title="Account: Log In or Sign Up"
                  aria-label="Account, Login and Sign Up"
                  className="nav-icon-btn"
                  style={{
                    position: 'relative',
                    backgroundColor: authDropdownOpen ? 'var(--bg-secondary)' : 'var(--white)',
                    borderColor: authDropdownOpen ? 'var(--text-primary)' : 'var(--border)',
                    color: authDropdownOpen ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer'
                  }}
                >
                  <User size={19} className="nav-btn-icon" />
                </button>

                {authDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '46px',
                      right: 0,
                      width: 'min(310px, calc(100vw - 24px))',
                      backgroundColor: 'var(--white)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-lg, 12px)',
                      boxShadow: '0 16px 40px rgba(0, 0, 0, 0.16), 0 4px 12px rgba(0, 0, 0, 0.08)',
                      padding: '16px',
                      zIndex: 100
                    }}
                  >
                    {/* Popover Header */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-primary)',
                        flexShrink: 0
                      }}>
                        <User size={19} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          Sign In to Gather
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          Join hackathons, host & register
                        </div>
                      </div>
                    </div>

                    {/* Direct Auth Action Buttons */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <a
                        href="/login"
                        onClick={() => setAuthDropdownOpen(false)}
                        className="btn btn-secondary"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          width: '100%',
                          padding: '9px 14px',
                          fontSize: '0.85rem',
                          fontWeight: 700
                        }}
                      >
                        <LogIn size={15} /> Log In to Your Account
                      </a>
                      <a
                        href="/signup"
                        onClick={() => setAuthDropdownOpen(false)}
                        className="btn btn-primary"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          width: '100%',
                          padding: '9px 14px',
                          fontSize: '0.85rem',
                          fontWeight: 700
                        }}
                      >
                        <UserPlus size={15} /> Create New Account
                      </a>
                    </div>

                    {/* Quick Demo Persona Section */}
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      margin: '14px 0 10px',
                      gap: '8px'
                    }}>
                      <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-secondary)' }} />
                      <span style={{
                        fontSize: '0.66rem',
                        fontWeight: 700,
                        letterSpacing: '0.05em',
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase'
                      }}>
                        Quick Demo Sign-In
                      </span>
                      <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-secondary)' }} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <button
                        type="button"
                        onClick={() => handleQuickSignIn('PARTICIPANT', 'Shashank Singh', 'shashank@gather.build', '/dashboard')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: 'var(--radius-sm, 6px)',
                          border: '1px solid transparent',
                          backgroundColor: 'transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        className="demo-persona-row"
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981' }} />
                          Participant / Hacker
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Demo &rarr;</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickSignIn('ORGANIZER', 'Nexus Labs', 'organizer@nexuslabs.dev', '/organizer/dashboard')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: 'var(--radius-sm, 6px)',
                          border: '1px solid transparent',
                          backgroundColor: 'transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        className="demo-persona-row"
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#CFFF3F' }} />
                          Event Organizer
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Demo &rarr;</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickSignIn('JUDGE', 'Dr. Alan Turing', 'judge@hackathon.org', '/judge/evaluations')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: 'var(--radius-sm, 6px)',
                          border: '1px solid transparent',
                          backgroundColor: 'transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        className="demo-persona-row"
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3B82F6' }} />
                          Hackathon Judge
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Demo &rarr;</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickSignIn('ADMIN', 'Gather Root', 'admin@gather.build', '/admin')}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          borderRadius: 'var(--radius-sm, 6px)',
                          border: '1px solid transparent',
                          backgroundColor: 'transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease'
                        }}
                        className="demo-persona-row"
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
                          Platform Admin
                        </span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Demo &rarr;</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
          ) : (
            /* Case 2: USER IS AUTHENTICATED -> Show authenticated portal tools & Account Dropdown */
            <>
              <div className="desktop-auth-container">
                {/* Notifications */}
                <a
                  href="/notifications"
                  title="Notifications"
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '38px',
                    height: '38px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--white)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer'
                  }}
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-3px',
                      right: '-3px',
                      width: '10px',
                      height: '10px',
                      backgroundColor: 'var(--accent-primary)',
                      border: '2px solid var(--bg-primary)',
                      borderRadius: '50%'
                    }} />
                  )}
                </a>

                {/* Role-Specific Portal Button */}
                {currentUser?.role === 'ORGANIZER' && (
                  <a href="/organizer/events/new" className="btn btn-accent btn-sm">
                    <Plus size={15} /> Create Event
                  </a>
                )}
                {currentUser?.role === 'JUDGE' && (
                  <a href="/judge/evaluations" className="btn btn-primary btn-sm">
                    <Code size={15} /> Judge Portal
                  </a>
                )}
                {currentUser?.role === 'ADMIN' && (
                  <a href="/admin" className="btn btn-primary btn-sm">
                    <Shield size={15} /> Admin Hub
                  </a>
                )}
                {currentUser?.role === 'PARTICIPANT' && (
                  <a href="/dashboard" className="btn btn-secondary btn-sm">
                    <User size={15} /> Dashboard
                  </a>
                )}
              </div>

              {/* User Profile Avatar & Dropdown (Unified for desktop & mobile) */}
              <div style={{ position: 'relative' }} ref={userDropdownRef}>
                <button
                  onClick={() => {
                    setUserDropdownOpen(!userDropdownOpen);
                    setAuthDropdownOpen(false);
                  }}
                  className="nav-profile-box"
                  title={`Account: ${currentUser?.name} (${currentUser?.role})`}
                  aria-label="User Account Menu"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    height: '38px',
                    padding: '0 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    backgroundColor: userDropdownOpen ? 'var(--bg-secondary)' : 'var(--white)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  <span style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: currentUser?.role === 'ORGANIZER' ? '#CFFF3F' : currentUser?.role === 'JUDGE' ? '#3B82F6' : currentUser?.role === 'ADMIN' ? '#EF4444' : '#10B981',
                    flexShrink: 0
                  }} />
                  <span className="profile-name-text" style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentUser?.name || 'Account'}
                  </span>
                  <ChevronDown size={14} color="var(--text-secondary)" className="profile-chevron" style={{ flexShrink: 0 }} />
                </button>

                {userDropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '46px',
                    right: 0,
                    width: '240px',
                    backgroundColor: 'var(--white)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-hover)',
                    padding: '8px',
                    zIndex: 100
                  }}>
                    <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border-secondary)', marginBottom: '6px' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{currentUser?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{currentUser?.email}</div>
                      <div style={{
                        marginTop: '6px',
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: 'var(--bg-primary)',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase'
                      }}>
                        Role: {currentUser?.role}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      {currentUser?.role === 'ORGANIZER' ? (
                        <>
                          <a
                            href="/organizer/dashboard"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-primary)' }}
                          >
                            <Calendar size={14} /> Organizer Dashboard
                          </a>
                          <a
                            href="/organizer/events/new"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-primary)' }}
                          >
                            <Plus size={14} /> Create Event
                          </a>
                        </>
                      ) : currentUser?.role === 'JUDGE' ? (
                        <a
                          href="/judge/evaluations"
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-primary)' }}
                        >
                          <Code size={14} /> Judging Workspace
                        </a>
                      ) : currentUser?.role === 'ADMIN' ? (
                        <a
                          href="/admin"
                          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-primary)' }}
                        >
                          <Shield size={14} /> Admin Hub
                        </a>
                      ) : (
                        <>
                          <a
                            href="/dashboard"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-primary)' }}
                          >
                            <User size={14} /> My Dashboard
                          </a>
                          <a
                            href="/certificates"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-primary)' }}
                          >
                            <Award size={14} /> My Certificates
                          </a>
                        </>
                      )}

                      <button
                        onClick={handleLogout}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '8px 10px',
                          fontSize: '0.82rem',
                          color: 'var(--danger)',
                          backgroundColor: 'transparent',
                          border: 'none',
                          borderTop: '1px solid var(--border-secondary)',
                          marginTop: '6px',
                          cursor: 'pointer',
                          width: '100%',
                          textAlign: 'left'
                        }}
                      >
                        <LogOut size={14} /> Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              setAuthDropdownOpen(false);
              setUserDropdownOpen(false);
            }}
            className="mobile-only-btn"
            aria-label="Toggle navigation menu"
            style={{
              backgroundColor: mobileMenuOpen ? 'var(--bg-secondary)' : 'transparent',
              borderColor: mobileMenuOpen ? 'var(--accent-primary)' : 'transparent',
              color: 'var(--text-primary)'
            }}
          >
            {mobileMenuOpen ? <X size={22} className="nav-btn-icon" /> : <Menu size={22} className="nav-btn-icon" />}
          </button>
        </div>
      </div>
    </header>

    {/* Mobile Drawer (Decoupled from header so backdrop-filter does NOT trap or clip fixed position) */}
    {mobileMenuOpen && (
      <div
        className="mobile-drawer-portal"
        style={{
          position: 'fixed',
          top: '68px',
          left: 0,
          right: 0,
          bottom: 0,
          height: 'calc(100dvh - 68px)',
          backgroundColor: 'var(--bg-primary)',
          color: 'var(--text-primary)',
          padding: '16px 20px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          borderTop: '1px solid var(--border)',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          zIndex: 99,
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.7)'
        }}
      >
        {/* User profile card inside mobile drawer if logged in */}
        {isLoggedIn && currentUser && (
          <div style={{
            padding: '14px 16px',
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '4px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--text-primary)' }}>{currentUser.name}</div>
              <span className="badge badge-lime" style={{ fontSize: '0.7rem' }}>
                {currentUser.role}
              </span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{currentUser.email}</div>
          </div>
        )}

        {/* Navigation Links Group */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            paddingLeft: '4px',
            marginBottom: '2px'
          }}>
            Navigation
          </div>

          {navLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            const LinkIcon = link.icon;
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: isActive ? 'var(--bg-secondary)' : 'var(--card-bg)',
                  border: '1px solid',
                  borderColor: isActive ? 'var(--accent-primary)' : 'var(--border)',
                  textDecoration: 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isActive ? 'rgba(207, 255, 63, 0.15)' : 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: isActive ? 'var(--accent-primary)' : 'var(--text-primary)',
                    flexShrink: 0
                  }}>
                    <LinkIcon size={18} />
                  </div>
                  <div>
                    <div style={{
                      fontSize: '0.96rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)'
                    }}>
                      {link.name}
                    </div>
                    <div style={{
                      fontSize: '0.74rem',
                      color: 'var(--text-secondary)',
                      marginTop: '1px'
                    }}>
                      {link.desc}
                    </div>
                  </div>
                </div>
                <ChevronRight size={18} color={isActive ? 'var(--accent-primary)' : 'var(--text-muted)'} />
              </a>
            );
          })}
        </div>

        {/* Quick Search trigger */}
        <a
          href="/search"
          onClick={() => setMobileMenuOpen(false)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '11px 14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            fontSize: '0.86rem',
            fontWeight: 500,
            textDecoration: 'none'
          }}
        >
          <Search size={16} color="var(--accent-primary)" />
          <span style={{ color: 'var(--text-secondary)' }}>Search events, hackathons, tags...</span>
        </a>

        {/* Quick role-specific portal action links for mobile if authenticated */}
        {isLoggedIn && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '4px 0' }}>
            {currentUser?.role === 'ORGANIZER' && (
              <>
                <a
                  href="/organizer/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}
                >
                  <Calendar size={17} color="var(--accent-primary)" /> Organizer Dashboard
                </a>
                <a
                  href="/organizer/events/new"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}
                >
                  <Plus size={17} color="var(--accent-primary)" /> Create Event
                </a>
              </>
            )}
            {currentUser?.role === 'JUDGE' && (
              <a
                href="/judge/evaluations"
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}
              >
                <Code size={17} color="var(--accent-primary)" /> Judging Workspace
              </a>
            )}
            {currentUser?.role === 'ADMIN' && (
              <a
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}
              >
                <Shield size={17} color="var(--accent-primary)" /> Admin Hub
              </a>
            )}
            <a
              href="/notifications"
              onClick={() => setMobileMenuOpen(false)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bell size={17} color="var(--accent-primary)" /> Notifications
              </span>
              {unreadCount > 0 && (
                <span className="badge badge-lime">{unreadCount} new</span>
              )}
            </a>
            <a
              href="/certificates"
              onClick={() => setMobileMenuOpen(false)}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border)', fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}
            >
              <Award size={17} color="var(--accent-primary)" /> My Certificates
            </a>
          </div>
        )}
        
        {/* Appearance Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 14px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--card-bg)',
          border: '1px solid var(--border)'
        }}>
          <div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Appearance
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              Dark, Light & System theme
            </div>
          </div>
          <ThemeToggle showMenu={true} size="md" />
        </div>

        {/* Bottom Actions */}
        <div style={{ marginTop: 'auto', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {!isLoggedIn ? (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <a
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-secondary btn-lg"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--white)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border)',
                    fontWeight: 700,
                    fontSize: '0.92rem'
                  }}
                >
                  <LogIn size={16} /> Log In
                </a>
                <a
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-primary btn-lg"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--btn-primary-bg)',
                    color: 'var(--btn-primary-text)',
                    fontWeight: 700,
                    fontSize: '0.92rem'
                  }}
                >
                  <UserPlus size={16} /> Sign Up
                </a>
              </div>

              {/* Quick Persona Demo Switcher */}
              <div style={{
                padding: '10px 12px',
                backgroundColor: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                marginTop: '4px'
              }}>
                <div style={{
                  fontSize: '0.70rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  color: 'var(--text-muted)',
                  marginBottom: '8px',
                  textTransform: 'uppercase'
                }}>
                  1-Tap Demo Sign In
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => handleQuickSignIn('ORGANIZER', 'Sarah Connor', 'organizer@gather.build', '/organizer/dashboard')}
                    className="category-chip"
                    style={{ fontSize: '0.76rem', cursor: 'pointer' }}
                  >
                    Organizer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSignIn('JUDGE', 'Dr. Alan Turing', 'judge@hackathon.org', '/judge/evaluations')}
                    className="category-chip"
                    style={{ fontSize: '0.76rem', cursor: 'pointer' }}
                  >
                    Judge
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSignIn('ADMIN', 'Gather Root', 'admin@gather.build', '/admin')}
                    className="category-chip"
                    style={{ fontSize: '0.76rem', cursor: 'pointer' }}
                  >
                    Admin
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <a
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="btn btn-secondary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Participant Dashboard
              </a>
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="btn btn-danger btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                <LogOut size={16} /> Log Out
              </button>
            </>
          )}
        </div>
      </div>
    )}

    <style jsx>{`
      @media (max-width: 860px) {
        .desktop-nav {
          display: none !important;
        }
        .desktop-auth-container {
          display: none !important;
        }
        .mobile-only-btn {
          display: flex !important;
        }
      }
    `}</style>
  </>
  );
}
