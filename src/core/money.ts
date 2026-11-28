// ─── Logika uang (murni, tanpa React/Three) ──────────────────────────────────
// Dompet = jumlah lembar per pecahan. Bank dianggap punya persediaan tak terbatas.
// Semua fungsi mengembalikan objek baru (tidak mengubah input).

import { BREAK_RULES, DENOMINATIONS, SMALLEST_NOTE, STARTING_NOTES } from '../content/money';

export const BANK = 'bank';

export type Wallet = Record<number, number>;
export type Wallets = Record<string, Wallet>;

export type MoneyStep =
  | { kind: 'give'; from: string; to: string; notes: number[] }
  | { kind: 'break'; who: string; note: number; into: number[] };

export type MoneyResult =
  | { ok: true; wallets: Wallets; steps: MoneyStep[]; change: number }
  | { ok: false; reason: string };

const VALUES_DESC = DENOMINATIONS.map(d => d.value).sort((a, b) => b - a);

export function emptyWallet(): Wallet {
  return Object.fromEntries(DENOMINATIONS.map(d => [d.value, 0]));
}

export function startingWallet(): Wallet {
  return { ...emptyWallet(), ...STARTING_NOTES };
}

export function walletTotal(w: Wallet): number {
  return Object.entries(w).reduce((sum, [v, n]) => sum + Number(v) * n, 0);
}

export function noteCount(w: Wallet): number {
  return Object.values(w).reduce((a, b) => a + b, 0);
}

/** Pecah nominal menjadi lembaran sesedikit mungkin (greedy; cocok untuk pecahan ini). */
export function notesFor(amount: number): number[] {
  const out: number[] = [];
  let rest = amount;
  for (const v of VALUES_DESC) {
    while (rest >= v) {
      out.push(v);
      rest -= v;
    }
  }
  if (rest !== 0) throw new Error(`Nominal ${amount} bukan kelipatan Rp 50 rb`);
  return out;
}

function addNotes(w: Wallet, notes: number[], sign: 1 | -1): Wallet {
  const next = { ...w };
  for (const n of notes) next[n] = (next[n] ?? 0) + sign;
  return next;
}

function walletNotes(w: Wallet): number[] {
  return VALUES_DESC.flatMap(v => Array<number>(w[v] ?? 0).fill(v));
}

/**
 * Pilih lembaran dari dompet untuk membayar `amount`.
 * - Utamakan pas (tanpa kembalian) dengan lembar paling sedikit.
 * - Kalau tidak bisa pas: pilih total terkecil yang ≥ amount (kembalian sekecil mungkin).
 */
export function choosePayment(w: Wallet, amount: number, exactOnly = false): { notes: number[]; change: number } | null {
  const notes = walletNotes(w);
  const units = notes.map(n => n / SMALLEST_NOTE);
  const target = amount / SMALLEST_NOTE;
  const S = units.reduce((a, b) => a + b, 0);
  if (S < target) return null;

  // 0/1 knapsack: best[s] = lembar paling sedikit untuk total tepat s.
  const INF = Number.MAX_SAFE_INTEGER;
  const best = new Array<number>(S + 1).fill(INF);
  best[0] = 0;
  const take = units.map(() => new Uint8Array(S + 1));
  units.forEach((u, i) => {
    for (let s = S; s >= u; s--) {
      if (best[s - u] !== INF && best[s - u] + 1 < best[s]) {
        best[s] = best[s - u] + 1;
        take[i][s] = 1;
      }
    }
  });

  let sum = -1;
  for (let s = target; s <= (exactOnly ? target : S); s++) {
    if (best[s] !== INF) { sum = s; break; }
  }
  if (sum < 0) return null;

  const picked: number[] = [];
  let s = sum;
  for (let i = units.length - 1; i >= 0 && s > 0; i--) {
    if (take[i][s]) {
      picked.push(notes[i]);
      s -= units[i];
    }
  }
  return { notes: picked, change: (sum - target) * SMALLEST_NOTE };
}

/** Tukar satu lembar ke pecahan lebih kecil di bank. */
export function exchangeNote(wallets: Wallets, who: string, note: number): MoneyResult {
  const into = BREAK_RULES[note];
  if (!into) return { ok: false, reason: 'Pecahan terkecil tidak bisa ditukar lagi.' };
  const w = wallets[who];
  if (!w || (w[note] ?? 0) < 1) return { ok: false, reason: 'Tidak punya lembaran itu.' };
  return {
    ok: true,
    wallets: { ...wallets, [who]: addNotes(addNotes(w, [note], -1), into, 1) },
    steps: [{ kind: 'break', who, note, into }],
    change: 0,
  };
}

/** Pecahkan uang di dompet (lewat bank) sampai nominal pas bisa dibayar. */
function ensureExact(wallets: Wallets, who: string, amount: number, steps: MoneyStep[]): Wallets {
  let ws = wallets;
  for (let guard = 0; guard < 100 && !choosePayment(ws[who], amount, true); guard++) {
    // Tukar lembar terkecil yang masih bisa dipecah, supaya lembar besar tetap utuh.
    const note = [...VALUES_DESC].reverse().find(v => BREAK_RULES[v] && (ws[who][v] ?? 0) > 0);
    if (note === undefined) break;
    const r = exchangeNote(ws, who, note);
    if (!r.ok) break;
    ws = r.wallets;
    steps.push(...r.steps);
  }
  return ws;
}

/**
 * Pindahkan uang `amount` dari `from` ke `to` dengan lembaran nyata, termasuk kembalian.
 * Bank (`BANK`) selalu bisa membayar dan memberi kembalian.
 */
export function transferMoney(wallets: Wallets, from: string, to: string, amount: number): MoneyResult {
  if (from === to) return { ok: false, reason: 'Pengirim dan penerima sama.' };
  if (amount <= 0 || amount % SMALLEST_NOTE !== 0) return { ok: false, reason: 'Nominal harus kelipatan Rp 50 rb.' };

  const steps: MoneyStep[] = [];
  let ws = { ...wallets };

  if (from === BANK) {
    const notes = notesFor(amount);
    steps.push({ kind: 'give', from: BANK, to, notes });
    ws[to] = addNotes(ws[to], notes, 1);
    return { ok: true, wallets: ws, steps, change: 0 };
  }

  const plan = choosePayment(ws[from], amount);
  if (!plan) return { ok: false, reason: 'Uang tidak cukup.' };
  steps.push({ kind: 'give', from, to, notes: plan.notes });
  ws[from] = addNotes(ws[from], plan.notes, -1);
  if (to !== BANK) ws[to] = addNotes(ws[to], plan.notes, 1);

  if (plan.change > 0) {
    if (to === BANK) {
      const back = notesFor(plan.change);
      steps.push({ kind: 'give', from: BANK, to: from, notes: back });
      ws[from] = addNotes(ws[from], back, 1);
    } else {
      ws = ensureExact(ws, to, plan.change, steps);
      const back = choosePayment(ws[to], plan.change, true);
      if (!back) return { ok: false, reason: 'Kembalian tidak bisa disiapkan.' };
      steps.push({ kind: 'give', from: to, to: from, notes: back.notes });
      ws[to] = addNotes(ws[to], back.notes, -1);
      ws[from] = addNotes(ws[from], back.notes, 1);
    }
  }
  return { ok: true, wallets: ws, steps, change: plan.change };
}
