import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router';
import { Sidebar } from '../components/dashboard/sidebar.js';
import { HeaderBar } from '../components/dashboard/header-bar.js';
import { useAuthStore } from '../stores/auth.store.js';

// Calculate black or white text depending on brightness of background hex color
function getContrastColor(hexColor: string): string {
  const hex = hexColor.replace('#', '');
  if (hex.length !== 6) return '#FFFFFF';
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 128 ? '#2B2233' : '#FFFFFF';
}

// Darken hex color by 12% to compute the hover shade
function getHoverColor(hexColor: string): string {
  const hex = hexColor.replace('#', '');
  if (hex.length !== 6) return '#9B5B8C';
  let r = parseInt(hex.substring(0, 2), 16);
  let g = parseInt(hex.substring(2, 4), 16);
  let b = parseInt(hex.substring(4, 6), 16);
  r = Math.max(0, Math.floor(r * 0.88));
  g = Math.max(0, Math.floor(g * 0.88));
  b = Math.max(0, Math.floor(b * 0.88));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function DashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { company } = useAuthStore();

  const primaryColor = company?.primaryColor || '#6B3F69';

  // Inject company brand color onto :root so ALL CSS consumers see it —
  // CSS classes, @theme tokens, field-input:focus rings, SVG fills, etc.
  // This mirrors the same mechanism used in theme.store.ts.
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary', primaryColor);
    root.style.setProperty('--primary-foreground', getContrastColor(primaryColor));
    root.style.setProperty('--primary-hover', getHoverColor(primaryColor));
    root.style.setProperty('--ring', primaryColor);
  }, [primaryColor]);

  return (
    <div className="relative z-0 min-h-screen bg-background text-foreground transition-colors duration-300 p-5 flex gap-5">
      {/* Static Ambient Color Blobs - Lumière signature aura effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        {/* Blob 1 - primary color tint */}
        <div className="absolute top-[-120px] left-[-80px] w-[520px] h-[520px] rounded-full bg-primary blur-[90px] opacity-[0.12] dark:opacity-[0.06] transition-colors duration-500"></div>
        {/* Blob 2 - primary color tint */}
        <div className="absolute top-[40%] right-[-140px] w-[460px] h-[460px] rounded-full bg-primary blur-[90px] opacity-[0.1] dark:opacity-[0.05] transition-colors duration-500"></div>
        {/* Blob 3 - primary color tint */}
        <div className="absolute bottom-[-160px] left-[30%] w-[380px] h-[380px] rounded-full bg-primary blur-[90px] opacity-[0.08] dark:opacity-[0.04] transition-colors duration-500"></div>
      </div>

      {/* Sidebar navigation */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Main body wrapper */}
      <div
        className={`flex flex-col min-h-screen flex-1 min-w-0 transition-all duration-300 ${
          isCollapsed ? 'pl-[var(--content-offset-collapsed)]' : 'pl-[var(--content-offset)]'
        }`}
      >
        <div className="sticky top-0 z-20 pb-5 pt-1.5">
          <HeaderBar />
        </div>

        {/* Dynamic page content outlet */}
        <main className="flex-1">
          <div className="mx-auto max-w-8xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
