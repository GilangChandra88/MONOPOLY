// ─── Panel simulasi transaksi uang ───────────────────────────────────────────

import { useEffect, useState } from 'react';
import { PAWNS, formatRupiah } from '../../content/gameContent';
import { BREAK_RULES, DENOMINATIONS, denomination } from '../../content/money';
import { BANK, exchangeNote, startingWallet, transferMoney, walletTotal, type MoneyStep, type Wallets } from '../../core/money';
import type { MoneySimScene, SimPlayer } from './MoneySimScene';

export const SIM_PLAYERS: SimPlayer[] = (['ojol', 'emak', 'sultan'] as const).map(id => {
  const p = PAWNS.find(x => x.id === id)!;
  return { id, name: p.name, color: p.color, pawn: id };
});

const PRESETS = [250_000, 600_000, 1_200_000, 1_500_000, 3_000_000];
const DENOMS_DESC = [...DENOMINATIONS].reverse();

const nameOf = (id: string) => (id === BANK ? 'Bank' : SIM_PLAYERS.find(p => p.id === id)?.name ?? id);
const short = (v: number) => `${denomination(v).numeral} ${denomination(v).unit === 'JUTA' ? 'jt' : 'rb'}`;

function freshWallets(): Wallets {
  return Object.fromEntries(SIM_PLAYERS.map(p => [p.id, startingWallet()]));
}

function describe(steps: MoneyStep[]): string[] {
  return steps.map(s => s.kind === 'give'
    ? `${nameOf(s.from)} → ${nameOf(s.to)}: ${s.notes.map(short).join(', ')}`
    : `${nameOf(s.who)} tukar ${short(s.note)} di bank → ${s.into.map(short).join(', ')}`);
}

interface MoneySimulatorProps {
  scene: MoneySimScene | null;
  onNarrate: (message: string) => void;
}

const field = 'w-full rounded-lg border border-white/15 bg-[#0F1719] px-2.5 py-2 text-sm text-white focus:border-[#EA6050] focus:outline-none';
const btn = 'rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold transition-colors hover:border-white/50 disabled:cursor-not-allowed disabled:opacity-40';

export default function MoneySimulator({ scene, onNarrate }: MoneySimulatorProps) {
  const [wallets, setWallets] = useState<Wallets>(freshWallets);
  const [from, setFrom] = useState(SIM_PLAYERS[0].id);
  const [to, setTo] = useState(SIM_PLAYERS[1].id);
  const [amount, setAmount] = useState('1200');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<{ title: string; lines: string[] }[]>([]);

  useEffect(() => {
    scene?.setWallets(wallets);
    // Hanya saat scene siap; selanjutnya scene diperbarui lewat animasi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  const run = async (title: string, steps: MoneyStep[], next: Wallets, narration: string) => {
    setBusy(true);
    onNarrate(narration);
    try {
      await scene?.play(steps, wallets);
    } finally {
      setWallets(next);
      setLog(l => [{ title, lines: describe(steps) }, ...l].slice(0, 12));
      setBusy(false);
    }
  };

  const pay = () => {
    const value = Math.round(Number(amount) * 1000);
    const r = transferMoney(wallets, from, to, value);
    if (!r.ok) { onNarrate(`Maaf, Kak. ${r.reason}`); return; }
    const breaks = r.steps.filter(s => s.kind === 'break').length;
    let msg = `${nameOf(from)} membayar ${formatRupiah(value)} ke ${nameOf(to)}.`;
    if (r.change > 0) msg += ` Kembaliannya ${formatRupiah(r.change)}.`;
    if (breaks > 0) msg += ` ${nameOf(to)} harus tukar uang kecil dulu di bank, ${breaks} kali. Biaya admin? Gratis, kali ini.`;
    else if (to === BANK) msg += ' Terima kasih atas setorannya, Kak.';
    void run(`${nameOf(from)} → ${nameOf(to)} · ${formatRupiah(value)}`, r.steps, r.wallets, msg);
  };

  const exchange = (note: number) => {
    const r = exchangeNote(wallets, from, note);
    if (!r.ok) { onNarrate(r.reason); return; }
    void run(`${nameOf(from)} tukar ${short(note)}`, r.steps, r.wallets,
      `Satu lembar ${short(note)} ditukar jadi ${BREAK_RULES[note].map(short).join(' + ')}. Nilainya sama, cuma lebih tebal dompetnya.`);
  };

  const reset = () => {
    const w = freshWallets();
    setWallets(w);
    scene?.setWallets(w);
    setLog([]);
    onNarrate('Dompet semua pemain kembali ke Rp 10 jt. Silakan bertransaksi lagi, Kak.');
  };

  const fromWallet = wallets[from];

  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <div className="font-mono text-[11px] font-semibold tracking-wider text-[#EA6050]">SIMULASI</div>
        <h2 className="text-2xl font-extrabold leading-tight" style={{ fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' }}>Transaksi Uang</h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-white/80">
          Uang dibayar pakai lembaran nyata. Kalau tidak ada uang pas, penerima memberi kembalian. Kalau penerima juga tidak punya uang kecil, ia tukar dulu di bank.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        {SIM_PLAYERS.map(p => (
          <button
            key={p.id}
            onClick={() => setFrom(p.id)}
            className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-sm ${from === p.id ? 'border-[#EA6050] bg-[#1C2A2E]' : 'border-white/10 hover:border-white/30'}`}
          >
            <span className="flex items-center gap-2 font-semibold"><span className="h-3 w-3 rounded-full" style={{ background: p.color }} />{p.name}</span>
            <span className="font-mono tabular-nums">{formatRupiah(walletTotal(wallets[p.id]))}</span>
          </button>
        ))}
      </div>

      <fieldset className="flex flex-col gap-2 rounded-xl border border-white/10 p-3" disabled={busy}>
        <legend className="px-1 font-mono text-[10.5px] font-semibold uppercase tracking-widest text-[#8EA0A2]">Bayar / beri uang</legend>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-xs text-[#8EA0A2]">Dari
            <select id="sim-from" className={field} value={from} onChange={e => setFrom(e.target.value)}>
              {SIM_PLAYERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              <option value={BANK}>Bank</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#8EA0A2]">Ke
            <select id="sim-to" className={field} value={to} onChange={e => setTo(e.target.value)}>
              {SIM_PLAYERS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              <option value={BANK}>Bank</option>
            </select>
          </label>
        </div>
        <label className="flex flex-col gap-1 text-xs text-[#8EA0A2]">Nominal (ribu rupiah, kelipatan 50)
          <input id="sim-amount" className={field} inputMode="numeric" value={amount} onChange={e => setAmount(e.target.value.replace(/[^0-9]/g, ''))} />
        </label>
        <div className="flex flex-wrap gap-1">
          {PRESETS.map(v => (
            <button key={v} type="button" onClick={() => setAmount(String(v / 1000))} className="rounded-md border border-white/10 bg-[#1C2A2E] px-2 py-1 text-[11.5px] hover:border-white/40">{formatRupiah(v)}</button>
          ))}
        </div>
        <button type="button" onClick={pay} disabled={busy || !amount} className={`${btn} border-[#EA6050] bg-[#EA6050] text-white hover:border-[#EA6050]`}>
          {busy ? 'Uang sedang berpindah…' : 'Bayar'}
        </button>
      </fieldset>

      {from !== BANK && fromWallet && (
        <div className="flex flex-col gap-1.5">
          <div className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-[#8EA0A2]">Dompet {nameOf(from)} · tukar ke uang kecil</div>
          {DENOMS_DESC.map(d => (
            <div key={d.value} className="flex items-center gap-2 border-b border-dashed border-white/10 py-1 text-[13px]">
              <span className="h-3 w-5 rounded-sm" style={{ background: d.color }} />
              <span className="flex-1">{formatRupiah(d.value)}</span>
              <span className="w-8 text-right font-mono tabular-nums">×{fromWallet[d.value] ?? 0}</span>
              <button
                onClick={() => exchange(d.value)}
                disabled={busy || !BREAK_RULES[d.value] || (fromWallet[d.value] ?? 0) < 1}
                className="rounded-md border border-white/15 px-2 py-0.5 text-[11px] font-semibold hover:border-white/50 disabled:opacity-30"
                title={BREAK_RULES[d.value] ? `Tukar jadi ${BREAK_RULES[d.value].map(short).join(' + ')}` : 'Pecahan terkecil'}
              >
                Tukar
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-[#8EA0A2]">Riwayat</div>
        <button onClick={reset} disabled={busy} className={btn}>Reset dompet</button>
      </div>
      {log.length === 0 ? (
        <p className="text-[12.5px] text-white/50">Belum ada transaksi. Coba bayar Rp 250 rb dari Sultan Medsos ke Ojol, lalu lihat kembaliannya.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {log.map((entry, i) => (
            <li key={i} className="rounded-lg bg-[#1C2A2E] px-2.5 py-2 text-[12px]">
              <div className="font-semibold">{entry.title}</div>
              {entry.lines.map((l, j) => <div key={j} className="font-mono text-[11px] text-[#8EA0A2]">{l}</div>)}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
