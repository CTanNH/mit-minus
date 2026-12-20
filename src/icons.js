/**
 * Crisp 24x24 minimalist geometric marks for all 40 Periodic Table elements.
 * Pure inline SVG — zero external requests, razor-sharp at any DPI.
 */

export const BRAND_VISUALS = {
  anthropic: {
    color: '#D97757',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.8 4h2.8L22 20h-2.9l-4.3-16Z"/><path d="M6.4 4h2.9l4.3 16h-2.9l-.9-3.6H5.8L4.9 20H2L6.4 4Zm.2 9.8h2.6L7.9 8.6l-1.3 5.2Z" fill="currentColor" stroke="none"/></svg>'
  },
  openai: {
    color: '#10A37F',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 3.2a4.6 4.6 0 0 1 4.6 4.6v4.2"/><path d="M19.6 7.6a4.6 4.6 0 0 1-1.7 6.3l-3.6 2.1"/><path d="M19.6 16.4a4.6 4.6 0 0 1-6.3 1.7l-3.6-2.1"/><path d="M12 20.8a4.6 4.6 0 0 1-4.6-4.6V12"/><path d="M4.4 16.4a4.6 4.6 0 0 1 1.7-6.3L9.7 8"/><path d="M4.4 7.6a4.6 4.6 0 0 1 6.3-1.7l3.6 2.1"/></svg>'
  },
  google: {
    color: '#4285F4',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"/></svg>'
  },
  microsoft: {
    color: '#00A4EF',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8.3" height="8.3" rx="1"/><rect x="12.7" y="3" width="8.3" height="8.3" rx="1" opacity=".82"/><rect x="3" y="12.7" width="8.3" height="8.3" rx="1" opacity=".82"/><rect x="12.7" y="12.7" width="8.3" height="8.3" rx="1" opacity=".65"/></svg>'
  },
  meta: {
    color: '#0866FF',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.8 16.5c-2.3 0-3.8-1.9-3.8-4.5s1.6-4.5 3.8-4.5c2.5 0 4.2 3.1 5.2 4.5 1-1.4 2.7-4.5 5.2-4.5 2.2 0 3.8 1.9 3.8 4.5s-1.5 4.5-3.8 4.5c-2.5 0-4.2-3.1-5.2-4.5-1 1.4-2.7 4.5-5.2 4.5Z"/></svg>'
  },
  xai: {
    color: '#18181B',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.2 3.5h3.5l5.1 6.9 5.5-6.9h2.2l-6.6 8.2 7 8.8h-3.5l-5.4-7.2-5.9 7.2H3.9l7-8.6-6.7-8.4Z"/></svg>'
  },
  apple: {
    color: '#18181B',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 12.6c0-2.1 1.7-3.2 1.8-3.3-1-1.5-2.6-1.7-3.1-1.7-1.3-.1-2.6.8-3.2.8-.7 0-1.7-.8-2.8-.8-1.5 0-2.8.9-3.6 2.2-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.4-.1 0-2.3-.9-2.3-3.4ZM14.5 6.1c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 2-.5 2.5-1.2Z"/></svg>'
  },
  amazon: {
    color: '#FF9900',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 13.5c0-3.3 2.1-5.5 4.8-5.5 2.3 0 3.7 1.3 3.7 3.7v3.6"/><path d="M16 11.7c-1.8-.3-5.2-.1-5.2 2.2 0 1.2.9 1.9 2.2 1.9 1.4 0 2.5-.7 3-1.7"/><path d="M4.5 18.2c3.8 2.4 10.6 2.6 15-.4"/><path d="M17.8 16.5l2.5.4-.7 2.4"/></svg>'
  },
  mistral: {
    color: '#FA520F',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="4" width="4" height="4"/><rect x="17" y="4" width="4" height="4"/><rect x="3" y="8" width="8" height="4"/><rect x="13" y="8" width="8" height="4"/><rect x="3" y="12" width="18" height="4"/><rect x="3" y="16" width="4" height="4"/><rect x="10" y="16" width="4" height="4"/><rect x="17" y="16" width="4" height="4"/></svg>'
  },
  deepseek: {
    color: '#4D6BFE',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13c2.5-5 8-7.5 13-5.5 2.8 1.1 4.5 3.3 5 5.5-2 2.8-5.2 4.5-9.2 4.5-4.4 0-7.2-1.8-8.8-4.5Z"/><circle cx="15.5" cy="11.5" r="1.2" fill="currentColor"/><path d="M3 13l-1-3.2 3.2 1"/></svg>'
  },
  alibaba: {
    color: '#FF6A00',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="11.5" cy="11.5" r="6.8"/><path d="M15.2 15.2 20 20"/><path d="M11.5 7.5v8M7.5 11.5h8" opacity=".65"/></svg>'
  },
  perplexity: {
    color: '#20B2AA',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7l7 5 7-5"/><path d="M5 17l7-5 7 5"/><rect x="5" y="7" width="14" height="10" rx="1" opacity=".6"/></svg>'
  },
  cohere: {
    color: '#39B58C',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9.5" cy="9" r="4.5"/><circle cx="16.5" cy="14.5" r="3.5" opacity=".75"/><circle cx="7.5" cy="17" r="2.5" opacity=".55"/></svg>'
  },
  bytedance: {
    color: '#38BDF8',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="9" width="3" height="10" rx="1.2"/><rect x="9" y="6" width="3" height="13" rx="1.2" opacity=".85"/><rect x="14" y="10" width="3" height="9" rx="1.2" opacity=".7"/><rect x="19" y="4" width="3" height="15" rx="1.2"/></svg>'
  },
  nvidia: {
    color: '#76B900',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/></svg>'
  },
  oracle: {
    color: '#F80000',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><rect x="3" y="7.5" width="18" height="9" rx="4.5"/></svg>'
  },
  palantir: {
    color: '#52525B',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="9.5" r="5.5"/><path d="M5 19.5c2.2-1.8 4.6-2.5 7-2.5s4.8.7 7 2.5"/></svg>'
  },
  commoncrawl: {
    color: '#7C3AED',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M3.8 9.5h16.4M3.8 14.5h16.4"/></svg>'
  },
  scale: {
    color: '#18181B',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 17l8-10 8 10H4Z"/><path d="M9 17l3-4 3 4"/></svg>'
  },
  databricks: {
    color: '#FF3621',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="M3 13l9 5 9-5"/><path d="M3 17.5 12 22l9-4.5"/></svg>'
  },
  amd: {
    color: '#ED1C24',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16v16l-5-5V9H9L4 4Zm0 16v-7l4 4v3H4Zm7 0-3-3h6l3 3h-6Z"/></svg>'
  },
  adobe: {
    color: '#FA0F00',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 4h6.6L3 20V4Zm18 0h-6.6L21 20V4Zm-9 5.8L15.8 20h-2.9l-1.1-3H9.3L12 9.8Z"/></svg>'
  },
  tencent: {
    color: '#0052D9',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M12 7v13"/><path d="M7 12h10" opacity=".6"/></svg>'
  },
  baidu: {
    color: '#2932E1',
    svg: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="9" r="2.2"/><circle cx="11" cy="6.5" r="2.2"/><circle cx="15.5" cy="7.5" r="2.2"/><circle cx="18.2" cy="11.5" r="2"/><path d="M12 11.5c-3.2 0-5.8 2.4-5.8 5.2 0 1.8 1.5 3.1 3.5 3.1h4.6c2 0 3.5-1.3 3.5-3.1 0-2.8-2.6-5.2-5.8-5.2Z"/></svg>'
  },
  huawei: {
    color: '#CF0A2C',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 18V5M12 18l-4.5-9.5M12 18l4.5-9.5M12 18l-8-5.5M12 18l8-5.5"/></svg>'
  },
  moonshot: {
    color: '#18181B',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/></svg>'
  },
  zhipu: {
    color: '#2563EB',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6h14L5 18h14"/></svg>'
  },
  salesforce: {
    color: '#00A1E0',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7.5 18h10a4 4 0 0 0 .8-7.9A5.2 5.2 0 0 0 8.2 8.4 4.2 4.2 0 0 0 7.5 18Z"/></svg>'
  },
  intel: {
    color: '#0071C5',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4z" fill="currentColor"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg>'
  },
  ibm: {
    color: '#054ADA',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>'
  },
  cursor: {
    color: '#18181B',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3.5 19.5 11l-6.6 2-2.9 6.5L5 3.5Z"/></svg>'
  },
  windsurf: {
    color: '#09B6A2',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M3 15c3-4 6-4 9 0s6 4 9 0"/><path d="M3 9c3-4 6-4 9 0s6 4 9 0" opacity=".65"/></svg>'
  },
  huggingface: {
    color: '#F59E0B',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="9.2" cy="10" r="1" fill="currentColor"/><circle cx="14.8" cy="10" r="1" fill="currentColor"/><path d="M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2"/></svg>'
  },
  reddit: {
    color: '#FF4500',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><ellipse cx="12" cy="14" rx="7.5" ry="5.2"/><path d="M12 8.8 14 4l3.5 1"/><circle cx="18.2" cy="5.3" r="1.1" fill="currentColor"/><circle cx="9.3" cy="13.5" r="1" fill="currentColor"/><circle cx="14.7" cy="13.5" r="1" fill="currentColor"/></svg>'
  },
  minimax: {
    color: '#EC4899',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17V7l4.5 6L12 7l3.5 6L20 7v10"/></svg>'
  },
  netflix: {
    color: '#E50914',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20V4l10 16V4"/></svg>'
  },
  spotify: {
    color: '#1DB954',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8 9.8c2.8-.9 5.8-.7 8.4.6M8.7 13c2.3-.7 4.7-.5 6.8.5M9.5 16c1.8-.5 3.6-.3 5.2.4"/></svg>'
  },
  tesla: {
    color: '#CC0000',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5c4.5-1.5 11.5-1.5 16 0"/><path d="M8 9.5h8L12 20 8 9.5Z"/></svg>'
  },
  samsung: {
    color: '#1428A0',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-14 12 12)"/></svg>'
  },
  nintendo: {
    color: '#E60012',
    svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6.5" width="18" height="11" rx="5.5"/><circle cx="8.5" cy="10.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="13.5" r="1.2" fill="currentColor"/><path d="M12 6.5v11"/></svg>'
  }
};

export const FALLBACK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 9l6 6M15 9l-6 6"/></svg>';
