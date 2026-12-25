'use client';

import { useEffect } from 'react';

/**
 * ContentProtection Component
 * Enforces clipboard copy restrictions across the website
 * while ensuring 100% of links, buttons, navigation, and form inputs work flawlessly.
 */
export default function ContentProtection() {
  useEffect(() => {
    const isInteractive = (el: EventTarget | null): boolean => {
      if (!el || !(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'A' ||
        tag === 'BUTTON' ||
        tag === 'SELECT' ||
        tag === 'OPTION' ||
        el.isContentEditable ||
        Boolean(el.closest('a, button, input, textarea, select'))
      );
    };

    // 1. Intercept and block clipboard copy & cut operations on non-input text
    const handleClipboardEvent = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (!isInput) {
        e.preventDefault();
        if (e.clipboardData) {
          e.clipboardData.clearData();
        }
      }
    };

    // 2. Block keyboard copy shortcuts (Ctrl+C, Cmd+C, Ctrl+X, Cmd+X, Ctrl+A, Cmd+A, Ctrl+U)
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (isInput) return;

      const isModifier = e.ctrlKey || e.metaKey;
      if (isModifier) {
        const key = e.key.toLowerCase();
        if (key === 'c' || key === 'x' || key === 'a' || key === 'u') {
          e.preventDefault();
          window.getSelection()?.removeAllRanges();
        }
      }
    };

    // 3. Block right-click context menu on pure static text (allows links/buttons to work)
    const handleContextMenu = (e: MouseEvent) => {
      if (!isInteractive(e.target)) {
        e.preventDefault();
      }
    };

    document.addEventListener('copy', handleClipboardEvent);
    document.addEventListener('cut', handleClipboardEvent);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.removeEventListener('copy', handleClipboardEvent);
      document.removeEventListener('cut', handleClipboardEvent);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  return null;
}
