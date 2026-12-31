/**
 * Compact URL-safe base64url encoder/decoder for stateless shareable reports
 * (/report/<token>) + localStorage history persistence.
 */
import type { BirthInput, CalibrationContext, Gender } from './types';

interface CompactPayload {
  n: string;
  g: 'm' | 'f';
  d: number;
  m: number;
  y: number;
  h: number;
  v: number;
  z?: number;
  c?: [CalibrationContext['relationship'], CalibrationContext['work'], CalibrationContext['concern']];
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodeBirthToken(input: BirthInput): string {
  const payload: CompactPayload = {
    n: input.name.trim() || 'Bạn',
    g: input.gender === 'female' ? 'f' : 'm',
    d: input.day,
    m: input.month,
    y: input.year,
    h: input.hourSlot,
    v: input.viewYear,
  };
  if (input.tzOffset !== undefined && input.tzOffset !== 7) {
    payload.z = input.tzOffset;
  }
  if (input.calibration) {
    payload.c = [
      input.calibration.relationship,
      input.calibration.work,
      input.calibration.concern,
    ];
  }
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return bytesToBase64Url(bytes);
}

export function decodeBirthToken(token: string): BirthInput | null {
  try {
    const bytes = base64UrlToBytes(token);
    const json = new TextDecoder().decode(bytes);
    const p = JSON.parse(json) as Partial<CompactPayload>;
    if (
      typeof p.d !== 'number' ||
      typeof p.m !== 'number' ||
      typeof p.y !== 'number' ||
      typeof p.h !== 'number'
    ) {
      return null;
    }
    const gender: Gender = p.g === 'f' ? 'female' : 'male';
    const result: BirthInput = {
      name: typeof p.n === 'string' && p.n.trim() ? p.n.trim() : 'Bạn',
      gender,
      day: Math.max(1, Math.min(31, Math.round(p.d))),
      month: Math.max(1, Math.min(12, Math.round(p.m))),
      year: Math.max(1905, Math.min(2095, Math.round(p.y))),
      hourSlot: Math.max(0, Math.min(12, Math.round(p.h))),
      viewYear: typeof p.v === 'number' ? Math.max(2025, Math.min(2034, Math.round(p.v))) : 2027,
      tzOffset: typeof p.z === 'number' ? p.z : 7,
    };
    if (Array.isArray(p.c) && p.c.length === 3) {
      result.calibration = {
        relationship: p.c[0],
        work: p.c[1],
        concern: p.c[2],
      };
    }
    return result;
  } catch {
    return null;
  }
}

export interface SavedReportEntry {
  token: string;
  name: string;
  gender: Gender;
  solarDate: string;
  yearCanChi: string;
  menhLabel: string;
  viewYear: number;
  savedAt: string;
}

const HISTORY_KEY = 'tuviavh_history_v1';

export function loadReportHistory(): SavedReportEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReportHistoryEntry(entry: SavedReportEntry): void {
  try {
    const list = loadReportHistory().filter((e) => e.token !== entry.token);
    const updated = [entry, ...list].slice(0, 12);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function removeReportHistoryEntry(token: string): void {
  try {
    const list = loadReportHistory().filter((e) => e.token !== token);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

export const SAMPLE_INPUT: BirthInput = {
  name: 'Hà Thái Sơn',
  gender: 'male',
  day: 13,
  month: 1,
  year: 2004,
  hourSlot: 4, // Giờ Thìn 7h-9h
  viewYear: 2027,
  tzOffset: 7,
  calibration: {
    relationship: 'single',
    work: 'employed',
    concern: 'wealth',
  },
};
