// entry22: e21 lane machine, concentrated sizing for the forward 6h.
// Pump.fun 6H Paper Sprint (Dec 15), entry e22. Board server
// 2026-12-17T03:58Z: rank1 +430.720 SOL on 10823 fills / 141 mints,
// paid-10 cutoff +110.201 on 760 fills / 29 mints, our e20 rank14
// +89.673 on 2675 fills / 124 mints, gap -20.528 SOL. PnL per mint
// at the cutoff is 3.8 SOL against our 0.72. The dev board is a 24h
// sample; the prize is scored on a fresh forward 6h window, where
// rank 14 and rank 500 pay the same zero. Entry 22 trades dev-window
// breadth for size per mint: seed target 0.38 of equity (early 0.52),
// bank rungs take 0.25 instead of 0.4 so a winner keeps a larger
// stub, breadth target 5 and no wave-extra mints. Entry gates, dip
// band, stops, skim and the probe lane stay as entry 21 ran them.
// An equity-gated compounding variant was built first and dropped:
// its 50 SOL gate never fired in any 6h window tested, so it changed
// nothing where the prize is decided. See TEST_RESULTS.md.
//
// Basis e16 persis (rolling med +15,30 q3 +19,69, grade-local
// +89,532, gap -20,34 ke cutoff paid-10 +109,871). Diagnosis
// e20: dari 52 mint peak/base >=5x di dev, 39 tidak dimasuki;
// 20 di antaranya bundle satu slot langsung graduation reserve
// 85, mustahil dimasuki causal. Slot tidak pernah mengikat
// (posisi rata-rata 0,21 dari 5, tidak pernah 4+), jadi
// preemption slot bukan obatnya. Runner addressable yang
// terlewat gagal gate ret200 di semua momen terbaiknya: mereka
// menyeberang reserve 25 dalam hitungan slot dengan trade
// sedikit, buy share ~1, avg buy besar, hampir tanpa sell.
// Sinyal bersih persis di penyeberangan pertama reserve >=25
// (trades <=25, share >=0,95, avgBuy >=1,2, sellFrac <=0,05)
// punya futMax median 1,66; masuk sejak reserve 12 seperti
// lane clean e17 presisinya runtuh.
//
// Yang ditambah: lane probe 5. Probe 1% equity, hanya sesudah
// equity >=25, hanya dari kas idle (free sesudah probe tetap
// >35% equity, kas seed momentum tidak disentuh), maks 1
// konkuren, cooldown 300 slot, tidak makan kuota breadth,
// stop 0,82, time stop 120 slot di bawah mark 1,1, bank keluar
// penuh di mark 1,5. Promosi pyramid ke lane momentum diuji di
// mark 1,3/1,6/2,0 dan selalu kalah dari bank keluar: add
// mengejar peak wave pertama.
// Seed momentum mempreempt probe/guard terlemah kalau slot
// ketat (>=4 terisi). Lane continuation flow dan probe tanpa
// gate equity runtuh di turnamen (dev 26-56); versi ini
// rolling identik e16 di 4 key, dev sim 2-key +89,75, dev
// 8-key +81,49 lawan e16 +80,14. Angka lengkap TEST_RESULTS.md.
//
// Harness: modal paper 10 SOL, maks 5 posisi terbuka, beli per
// batch per mint cap 1% real reserve, latensi fill 2 slot, skor
// net PnL window 6h segar, guardrail 20 koin round trip dan
// max drawdown <= 50%. Keputusan hanya membaca slot dan event
// batch: tanpa jam, environment, randomness, network.

import type { Batch, BotState, OrderInput } from './vendor/makefun-bot.ts';

export interface Params {
  rMin: number; rMax: number; minTrades: number; minBuyers: number;
  minBuyShare: number; flowMin: number; flowHalfLife: number;
  maxAge: number; dipMin: number; dipMax: number; ret200Min: number;
  maxPositions: number; reentryCooldown: number; cooldownWin: number;
  seedFrac: number; seedFloor: number;
  tierMarks: number[]; tierFracs: number[];
  addMaxMult: number; addFlowMin: number; addDipMax: number;
  cashReserveFrac: number; reserveCapMult: number;
  convictionK: number; convCap: number; convFloor: number;
  bankMarks: number[]; bankFrac: number;
  skimPct: number; skimArmMult: number; skimFrac: number; skimEvery: number;
  stopMult: number; trailArmMult: number; trailDrop: number;
  rExit: number; flowExit: number; staleSlots: number;
  timeStop: number; timeStopMult: number; dustExitSkip: number;
  breadthTarget: number; breadthFrac: number; breadthLateFrac: number;
  breadthFlow: number;
  breadthTrades: number; breadthBuyers: number;
  breadthRMin: number; breadthRMax: number; breadthAge: number;
  waveExtra: number; waveEquity: number;
  guardTarget: number; guardCapFrac: number; guardTimeStop: number;
  guardStopMult: number; guardBankMult: number; guardSlots: number;
  guardRMin: number; guardTrades: number; guardBuyers: number;
  guardFlow: number; guardPromoteMult: number;
  snipTarget: number; snipCapFrac: number; snipRMin: number;
  snipRMax: number; snipTrades: number; snipBuyers: number;
  snipFlow: number; snipBankMult: number; snipStopMult: number;
  snipTimeStop: number; snipPromoteMult: number; snipAge: number;
  snipEquityMin: number; snipMaxCommitted: number;
  brakeDd1: number; brakeF1: number; brakeDd2: number; brakeF2: number;
  regimeEquity: number; regimeSlots: number; earlyBreadthTarget: number;
  earlyStopMult: number; earlySeedFrac: number; earlyAddVelMin: number;
  minBuyAmt: number; sellCapFrac: number; sellChunks: number;
  reentryBoost: number; reentryWinMult: number;
  reentryCooldownWin: number; reentryFlow: number;
  reentryPeakFrac: number; reentryReserveMax: number;
  hotMult: number; hotSlots: number; hotLateEquity: number;
  convResK: number;
  probeFrac: number; probeMode: number; probePromote: number;
  probeStop: number; probeTime: number; probeMaxConc: number;
  probeCooldown: number; probeEquityMin: number; probeCashFrac: number;
  probeResMin: number; probeResMax: number; probeFlow: number;
  probeSellFracMax: number; probePxPeakMin: number; probePxPeakMax: number;
  probeAgeMax: number; probePreemptAt: number; probePromoteSize: number; probeBankMult: number;
}

export const DEFAULT_PARAMS: Params = {
  rMin: 4, rMax: 60, minTrades: 25, minBuyers: 15, minBuyShare: 0.5,
  flowMin: 0.8, flowHalfLife: 250, maxAge: 3000,
  dipMin: 0.85, dipMax: 0.92, ret200Min: 1.2,
  maxPositions: 5, reentryCooldown: 0, cooldownWin: 0,
  seedFrac: 0.38, seedFloor: 1.25,
  tierMarks: [1.4, 2.0, 3.0, 4.5], tierFracs: [0.12, 0.35, 0.9, 1.8],
  addMaxMult: 1.4, addFlowMin: 2, addDipMax: 0.7,
  cashReserveFrac: 0.03, reserveCapMult: 0.6,
  convictionK: 0.3, convCap: 1.3, convFloor: 0.7,
  bankMarks: [1.5, 2, 3, 5, 8], bankFrac: 0.25,
  skimPct: 0.1, skimArmMult: 1.8, skimFrac: 0.28, skimEvery: 2,
  stopMult: 0.62, trailArmMult: 1.8, trailDrop: 0.25,
  rExit: 1.2, flowExit: -8, staleSlots: 3000,
  timeStop: 350, timeStopMult: 1.05, dustExitSkip: 0.005,
  breadthTarget: 5, breadthFrac: 0.005, breadthLateFrac: 0.01,
  breadthFlow: 3,
  breadthTrades: 25, breadthBuyers: 15,
  breadthRMin: 4, breadthRMax: 60, breadthAge: 3000,
  waveExtra: 0, waveEquity: 30,
  guardTarget: 22, guardCapFrac: 0.005, guardTimeStop: 90,
  guardStopMult: 0.85, guardBankMult: 1.06, guardSlots: 3,
  guardRMin: 4, guardTrades: 25, guardBuyers: 15,
  guardFlow: 3, guardPromoteMult: 1.5,
  snipTarget: 120, snipCapFrac: 0.01, snipRMin: 0.5, snipRMax: 6,
  snipTrades: 3, snipBuyers: 3, snipFlow: 1.5, snipBankMult: 1.08,
  snipStopMult: 0.7, snipTimeStop: 120, snipPromoteMult: 1.8,
  snipAge: 600, snipEquityMin: 60, snipMaxCommitted: 5,
  brakeDd1: 0.2, brakeF1: 0.4, brakeDd2: 0.32, brakeF2: 0.2,
  regimeEquity: 21, regimeSlots: 33585, earlyBreadthTarget: 5,
  earlyStopMult: 0.66, earlySeedFrac: 0.52, earlyAddVelMin: -0.2,
  minBuyAmt: 0.03, sellCapFrac: 0.92, sellChunks: 6,
  reentryBoost: 1.5, reentryWinMult: 1.06,
  reentryCooldownWin: 100, reentryFlow: 3,
  reentryPeakFrac: 0.7, reentryReserveMax: 60,
  hotMult: 1.15, hotSlots: 500, hotLateEquity: 25, convResK: 0.11,
  probeFrac: 0.01, probeMode: 1, probePromote: 99,
  probeStop: 0.82, probeTime: 120, probeMaxConc: 1,
  probeCooldown: 300, probeEquityMin: 30, probeCashFrac: 0.35,
  probeResMin: 25, probeResMax: 45, probeFlow: 5,
  probeSellFracMax: 0.25, probePxPeakMin: 0.85, probePxPeakMax: 1.01,
  probeAgeMax: 600, probePreemptAt: 4, probePromoteSize: 0.5, probeBankMult: 1.5,
};

const LAMPORTS = 1e9;
const NEVER = -1e9;

// Lane ids: 1 momentum, 2 seed, 3 guardrail, 4 sniper.
interface Track {
  bornSlot: number; launchPx: number; tradeCount: number; buyCount: number;
  buyers: Set<string>; flowSol: number; flowAtSlot: number;
  peakPx: number; lastTradeAt: number; enteredAt: number;
  lastBuyAt: number; lastSkimAt: number; exitedAt: number;
  heldBefore: boolean; lane: number; bestMarkMult: number;
  bankedRungs: Set<number>; conv: number;
  lastExitMult: number; sizeMult: number;
  cycleCost: number; cycleProceeds: number;
  pxHist: { slot: number; price: number }[]; histStart: number;
  buyVol: number; sellVol: number; lastRes: number; probeDone: boolean;
  probeSnap: { slot: number; trades: number; share: number; avgBuy: number; sellFrac: number; age: number } | null;
}

function freshTrack(slot: number): Track {
  return {
    bornSlot: slot, launchPx: 0, tradeCount: 0, buyCount: 0,
    buyers: new Set(), flowSol: 0, flowAtSlot: slot, peakPx: 0,
    lastTradeAt: slot, enteredAt: -1, lastBuyAt: NEVER,
    lastSkimAt: NEVER, exitedAt: NEVER, heldBefore: false, lane: 0,
    bestMarkMult: 0, bankedRungs: new Set(), conv: 1,
    lastExitMult: 0, sizeMult: 1, cycleCost: 0, cycleProceeds: 0,
    pxHist: [], histStart: 0, buyVol: 0, sellVol: 0, lastRes: 0, probeDone: false, probeSnap: null,
  };
}

function lookbackReturn(t: Track, slot: number, horizon: number, price: number): number {
  const target = slot - horizon;
  let lo = t.histStart;
  let hi = t.pxHist.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (t.pxHist[mid]!.slot <= target) { found = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  if (found < 0) return -9;
  const base = t.pxHist[found]!.price;
  return base > 0 ? price / base - 1 : -9;
}

export function createStrategy(p: Params) {
  const tracks = new Map<string, Track>();
  const roundTripped = new Set<string>();
  const guardTripped = new Set<string>();
  const snipTripped = new Set<string>();
  const probeTripped = new Set<string>();
  let lastProbeAt = NEVER;
  let peakEquity = 10;
  let firstSlot = -1;
  let lastBankSlot = NEVER;

  const track = (mint: string, slot: number): Track => {
    let t = tracks.get(mint);
    if (!t) { t = freshTrack(slot); tracks.set(mint, t); }
    return t;
  };

  return (state: BotState, batch: Batch): OrderInput[] => {
    const slot = batch.slot;
    if (firstSlot < 0) firstSlot = slot;
    const orders: OrderInput[] = [];
    const txFee = Number(state.txFeeLamports()) / LAMPORTS;

    const tradedNow: string[] = [];
    for (const e of batch.events) {
      const t = track(e.mint, slot);
      if (e.event === 'CreateEvent') {
        t.bornSlot = slot;
        const vt = Number(BigInt(e.virtual_token_reserves));
        t.launchPx = vt > 0 ? Number(BigInt(e.virtual_quote_reserves)) / vt : 0;
        continue;
      }
      if (e.event !== 'TradeEvent') continue;
      tradedNow.push(e.mint);
      const amt = Number(BigInt(e.quote_amount)) / LAMPORTS;
      t.flowSol =
        t.flowSol * Math.pow(0.5, (slot - t.flowAtSlot) / p.flowHalfLife) +
        (e.is_buy ? amt : -amt);
      t.flowAtSlot = slot;
      t.tradeCount += 1;
      if (e.is_buy) { t.buyCount += 1; t.buyers.add(e.user); t.buyVol += amt; }
      else t.sellVol += amt;
      {
        const resNow = Number(BigInt(e.real_quote_reserves)) / LAMPORTS;
        if (!t.probeSnap && t.lastRes < 25 && resNow >= 25) {
          t.probeSnap = { slot, trades: t.tradeCount, share: t.buyCount / t.tradeCount,
            avgBuy: t.buyVol / Math.max(1, t.buyCount),
            sellFrac: t.sellVol / Math.max(0.001, t.buyVol + t.sellVol),
            age: slot - t.bornSlot };
        }
        t.lastRes = resNow;
      }
      t.lastTradeAt = slot;
      const vt = Number(BigInt(e.virtual_token_reserves));
      const px = vt > 0 ? Number(BigInt(e.virtual_quote_reserves)) / vt : 0;
      if (px > t.peakPx) t.peakPx = px;
      t.pxHist.push({ slot, price: px });
      while (t.histStart < t.pxHist.length && t.pxHist[t.histStart]!.slot < slot - 400) {
        t.histStart += 1;
      }
      if (t.histStart > 512) { t.pxHist.splice(0, t.histStart); t.histStart = 0; }
    }
    for (const f of batch.fills) {
      if (f.side === 'sell' && f.status === 'filled' && !state.positions.has(f.mint)) {
        roundTripped.add(f.mint);
        if (tracks.get(f.mint)?.lane === 3) guardTripped.add(f.mint);
        if (tracks.get(f.mint)?.lane === 4) snipTripped.add(f.mint);
        if (tracks.get(f.mint)?.lane === 5) probeTripped.add(f.mint);
      }
    }

    const priceOf = (mint: string): number => {
      const c = state.curves.get(mint);
      if (!c || c.virtual_token_reserves === 0n) return 0;
      return Number(c.virtual_quote_reserves) / Number(c.virtual_token_reserves);
    };
    const reserveOf = (mint: string): number => {
      const c = state.curves.get(mint);
      return c ? Number(c.real_quote_reserves) / LAMPORTS : 0;
    };
    const sellQuote = (mint: string, tokens: bigint): number => {
      const c = state.curves.get(mint);
      if (!c) return 0;
      const vq = Number(c.virtual_quote_reserves) / LAMPORTS;
      const vt = Number(c.virtual_token_reserves);
      const n = Number(tokens);
      if (vt <= 0 || n <= 0) return 0;
      return ((n * vq) / (vt + n)) * 0.9875;
    };
    const sellableTokens = (mint: string, tokens: bigint): bigint => {
      const c = state.curves.get(mint);
      if (!c) return tokens;
      const vq = Number(c.virtual_quote_reserves) / LAMPORTS;
      const vt = Number(c.virtual_token_reserves);
      const capQ = p.sellCapFrac * (Number(c.real_quote_reserves) / LAMPORTS);
      if (vq <= capQ) return tokens;
      const tMax = (capQ * vt) / (vq - capQ);
      return tMax >= Number(tokens) ? tokens : BigInt(Math.max(0, Math.floor(tMax)));
    };
    const flowAt = (t: Track): number =>
      t.flowSol * Math.pow(0.5, (slot - t.flowAtSlot) / p.flowHalfLife);

    let equity = Number(state.cash) / LAMPORTS;
    for (const [mint, h] of state.positions) equity += sellQuote(mint, h.token_amount);
    if (equity > peakEquity) peakEquity = equity;
    const dd = peakEquity > 0 ? 1 - equity / peakEquity : 0;
    const brake = dd > p.brakeDd2 ? p.brakeF2 : dd > p.brakeDd1 ? p.brakeF1 : 1;
    const earlyRegime = equity < p.regimeEquity || slot - firstSlot <= p.regimeSlots;
    const effBreadthTarget = earlyRegime ? p.earlyBreadthTarget : p.breadthTarget;
    const effStopMult = earlyRegime ? p.earlyStopMult : p.stopMult;
    const effSeedFrac = earlyRegime ? p.earlySeedFrac : p.seedFrac;
    const winnerReentry = (t: Track): boolean =>
      t.heldBefore && t.lastExitMult >= p.reentryWinMult;

    let free = Number(state.freeCashLamports()) / LAMPORTS;
    const pendingBuySol = new Map<string, number>();
    const pendingSell = new Set<string>();
    for (const pend of state.pending.values()) {
      if (pend.order.side === 'buy') {
        pendingBuySol.set(
          pend.order.mint,
          (pendingBuySol.get(pend.order.mint) ?? 0) +
            Number(BigInt(pend.order.quote_lamports)) / LAMPORTS,
        );
      } else pendingSell.add(pend.order.mint);
    }
    const committed = new Set<string>([...state.positions.keys(), ...pendingBuySol.keys()]);

    const queueSell = (mint: string, tokens: bigint): boolean => {
      if (tokens <= 0n || orders.length >= 16) return false;
      const n = sellableTokens(mint, tokens);
      if (n <= 0n) return false;
      const chunks = Math.max(1, Math.min(p.sellChunks, 16 - orders.length));
      let left = n;
      for (let i = 0; i < chunks && left > 0n; i++) {
        const part = i === chunks - 1 ? left : n / BigInt(chunks);
        if (part <= 0n) break;
        orders.push({ side: 'sell', mint, token_amount: part, max_slippage_bps: 10_000 });
        left -= part;
      }
      pendingSell.add(mint);
      return true;
    };
    const queueBuy = (mint: string, wantSol: number, lane = 0): boolean => {
      if (orders.length >= 16) return false;
      const cap = Number(state.maxBuyLamports(mint)) / LAMPORTS;
      const amt = Math.min(wantSol, cap, free - txFee);
      if (amt < p.minBuyAmt) return false;
      orders.push({
        side: 'buy', mint,
        quote_lamports: BigInt(Math.floor(amt * LAMPORTS)),
        max_slippage_bps: 10_000,
      });
      free -= amt + txFee;
      const t = track(mint, slot);
      t.lastBuyAt = slot;
      if (!committed.has(mint)) { t.cycleCost = 0; t.cycleProceeds = 0; }
      t.cycleCost += amt;
      if (!committed.has(mint)) {
        const fl = flowAt(t);
        const res0 = reserveOf(mint);
        t.conv = Math.max(p.convFloor,
          Math.min(p.convCap, 1 + p.convictionK * (fl / 8 - 1) +
            p.convResK * (Math.min(60, res0) / 25 - 1)));
        t.enteredAt = slot;
        t.bestMarkMult = 0;
        t.bankedRungs.clear();
        t.sizeMult = winnerReentry(t) ? p.reentryBoost : 1;
        if (lane !== 0) t.lane = lane;
      }
      t.heldBefore = true;
      committed.add(mint);
      return true;
    };

    for (const [mint, h] of state.positions) {
      const t = track(mint, slot);
      const c = state.curves.get(mint);
      if (!c || c.complete) continue;
      const price = priceOf(mint);
      const cost = Number(h.cost_lamports) / LAMPORTS;
      const mark = sellQuote(mint, h.token_amount);
      const markMult = cost > 0 ? mark / cost : 0;
      if (markMult > t.bestMarkMult) t.bestMarkMult = markMult;
      const avgPx = h.token_amount > 0n ? (cost * LAMPORTS) / Number(h.token_amount) : 0;
      const reserve = reserveOf(mint);
      const flow = flowAt(t);

      if (t.lane === 3 && markMult >= p.guardPromoteMult) t.lane = 2;
      if (t.lane === 4 && markMult >= p.snipPromoteMult) t.lane = 2;
      if (t.lane === 5 && markMult >= p.probePromote) { t.lane = 1; t.sizeMult = p.probePromoteSize; }

      const trailHit =
        t.bestMarkMult >= p.trailArmMult &&
        t.peakPx > 0 &&
        price <= t.peakPx * (1 - p.trailDrop);
      const laneExit =
        (t.lane === 3 &&
          (markMult >= p.guardBankMult ||
            mark <= cost * p.guardStopMult ||
            (t.enteredAt > 0 && slot - t.enteredAt > p.guardTimeStop))) ||
        (t.lane === 4 &&
          (markMult >= p.snipBankMult ||
            mark <= cost * p.snipStopMult ||
            (t.enteredAt > 0 && slot - t.enteredAt > p.snipTimeStop))) ||
        (t.lane === 5 &&
          (markMult >= p.probeBankMult ||
            mark <= cost * p.probeStop ||
            (t.enteredAt > 0 && slot - t.enteredAt > p.probeTime && mark < cost * 1.1)));
      const shouldExit =
        laneExit ||
        mark <= cost * effStopMult ||
        trailHit ||
        reserve < p.rExit ||
        (flow < p.flowExit && price < t.peakPx * 0.85) ||
        slot - t.lastTradeAt > p.staleSlots ||
        (t.enteredAt > 0 &&
          slot - t.enteredAt > p.timeStop &&
          mark < cost * p.timeStopMult);
      if (shouldExit) {
        if (!pendingSell.has(mint) && reserve >= p.dustExitSkip &&
            queueSell(mint, h.token_amount)) {
          t.exitedAt = slot;
          t.enteredAt = -1;
          t.cycleProceeds += mark;
          t.lastExitMult = t.cycleCost > 0
            ? t.cycleProceeds / t.cycleCost : markMult;
        }
        continue;
      }

      if (!pendingSell.has(mint)) {
        let banked = false;
        for (let i = 0; i < p.bankMarks.length; i++) {
          if (markMult >= p.bankMarks[i]! && !t.bankedRungs.has(i)) {
            const n = BigInt(Math.floor(Number(h.token_amount) * p.bankFrac));
            if (n > 0n && queueSell(mint, n)) {
              t.bankedRungs.add(i);
              t.lastSkimAt = slot;
              banked = true;
              lastBankSlot = slot;
              t.cycleProceeds += mark * p.bankFrac;
            }
            break;
          }
        }
        if (!banked && markMult >= p.skimArmMult &&
            mark >= cost * (1 + p.skimPct) &&
            slot - t.lastSkimAt >= p.skimEvery) {
          const n = BigInt(Math.floor(Number(h.token_amount) * p.skimFrac));
          if (n > 0n && sellQuote(mint, n) > 0.02 && queueSell(mint, n)) {
            t.lastSkimAt = slot;
            t.cycleProceeds += mark * p.skimFrac;
          }
        }
      }

      let targetFrac = effSeedFrac;
      for (let i = 0; i < p.tierMarks.length; i++) {
        if (t.bestMarkMult >= p.tierMarks[i]!) targetFrac = p.tierFracs[i]!;
      }
      let target = Math.max(p.seedFloor, targetFrac * brake * equity);
      const fade = Math.max(0, Math.min(1, (30 - equity) / 15));
      target *= 1 + (t.conv - 1) * fade;
      target *= t.sizeMult;
      if (equity >= p.hotLateEquity && slot - lastBankSlot <= p.hotSlots) {
        target *= p.hotMult;
      }
      if (t.lane === 3) target = Math.min(target, Math.max(0.05, p.guardCapFrac * equity));
      if (t.lane === 4) target = Math.min(target, Math.max(0.03, p.snipCapFrac * equity));
      if (t.lane === 5) target = Math.min(target, Math.max(0.03, p.probeFrac * equity));
      target = Math.min(target, p.reserveCapMult * reserve);
      const inFlight = pendingBuySol.get(mint) ?? 0;
      if (
        cost + inFlight < target &&
        slot - t.lastBuyAt >= 1 &&
        flow >= p.addFlowMin &&
        (!earlyRegime || lookbackReturn(t, slot, 50, price) >= p.earlyAddVelMin) &&
        (avgPx === 0 || price <= avgPx * p.addMaxMult) &&
        (t.peakPx === 0 || price >= t.peakPx * p.addDipMax) &&
        free > equity * p.cashReserveFrac
      ) {
        queueBuy(mint, target - cost - inFlight);
      }
    }

    const seen = new Set<string>();
    const candidates: { mint: string; score: number }[] = [];
    let committedNonGuard = 0;
    for (const mint of committed) if ((tracks.get(mint)?.lane ?? 0) < 3) committedNonGuard++;
    const seedTrips = roundTripped.size - guardTripped.size - snipTripped.size - probeTripped.size;
    for (const mint of tradedNow) {
      if (seen.has(mint) || committed.has(mint)) continue;
      seen.add(mint);
      const t = tracks.get(mint)!;
      const c = state.curves.get(mint);
      if (!c || c.complete) continue;
      const reserve = reserveOf(mint);
      const price = priceOf(mint);
      const flow = flowAt(t);
      const ret200 = lookbackReturn(t, slot, 200, price);
      const winRe = winnerReentry(t);
      const momentum =
        reserve >= p.rMin && reserve <= p.rMax &&
        t.tradeCount >= p.minTrades &&
        t.buyers.size >= p.minBuyers &&
        t.tradeCount > 0 && t.buyCount / t.tradeCount >= p.minBuyShare &&
        flow >= p.flowMin &&
        slot - t.bornSlot <= p.maxAge &&
        (t.launchPx === 0 || price >= t.launchPx) &&
        (t.peakPx === 0 ||
          (price <= t.peakPx * p.dipMax && price >= t.peakPx * p.dipMin)) &&
        ret200 >= p.ret200Min &&
        slot - t.exitedAt > (t.bestMarkMult >= p.trailArmMult
          ? p.cooldownWin : p.reentryCooldown);
      if (momentum) {
        candidates.push({ mint, score: flow * Math.sqrt(reserve) });
      } else if (
        winRe &&
        slot - t.exitedAt > p.reentryCooldownWin &&
        flow >= p.reentryFlow &&
        reserve >= p.rMin && reserve <= p.reentryReserveMax &&
        (t.peakPx === 0 || price >= t.peakPx * p.reentryPeakFrac)
      ) {
        candidates.push({ mint, score: flow * Math.sqrt(reserve) });
      } else if (
        seedTrips + committedNonGuard <
          effBreadthTarget + (equity >= p.waveEquity ? p.waveExtra : 0) &&
        !t.heldBefore &&
        reserve >= p.breadthRMin && reserve <= p.breadthRMax &&
        t.tradeCount >= p.breadthTrades &&
        t.buyers.size >= p.breadthBuyers &&
        flow >= p.breadthFlow &&
        slot - t.bornSlot <= p.breadthAge
      ) {
        candidates.push({ mint, score: -0.9 });
      } else if (
        p.probeFrac > 0 && !t.heldBefore && !t.probeDone &&
        equity >= p.probeEquityMin &&
        slot - lastProbeAt >= p.probeCooldown &&
        reserve >= p.probeResMin && reserve <= p.probeResMax &&
        slot - t.bornSlot <= p.probeAgeMax &&
        (p.probeMode === 1
          ? (t.probeSnap !== null && slot - t.probeSnap.slot <= 60 &&
             t.probeSnap.trades <= 25 && t.probeSnap.share >= 0.95 &&
             t.probeSnap.avgBuy >= 1.2 && t.probeSnap.sellFrac <= 0.05 &&
             t.probeSnap.age <= 300)
          : (flow >= p.probeFlow && t.tradeCount >= 25 && t.buyers.size >= 20 &&
             t.sellVol / Math.max(0.001, t.buyVol + t.sellVol) <= p.probeSellFracMax &&
             t.peakPx > 0 && price >= t.peakPx * p.probePxPeakMin &&
             price <= t.peakPx * p.probePxPeakMax))
      ) {
        candidates.push({ mint, score: -1.2 });
      } else if (
        roundTripped.size + committed.size < p.guardTarget &&
        committed.size < p.guardSlots &&
        !t.heldBefore &&
        reserve >= p.guardRMin && reserve <= p.breadthRMax &&
        t.tradeCount >= p.guardTrades &&
        t.buyers.size >= p.guardBuyers &&
        flow >= p.guardFlow &&
        slot - t.bornSlot <= p.breadthAge
      ) {
        candidates.push({ mint, score: -2 });
      } else if (
        snipTripped.size + committed.size < p.snipTarget &&
        equity >= p.snipEquityMin &&
        committed.size < p.snipMaxCommitted &&
        !t.heldBefore &&
        reserve >= p.snipRMin && reserve <= p.snipRMax &&
        t.tradeCount >= p.snipTrades &&
        t.buyers.size >= p.snipBuyers &&
        flow >= p.snipFlow &&
        slot - t.bornSlot <= p.snipAge
      ) {
        candidates.push({ mint, score: -3 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);
    // Preemption: a real momentum seed evicts the weakest probe/guard
    // position when slots are tight, instead of waiting for its stop.
    if (candidates.some((c) => c.score >= 0) && committed.size >= p.probePreemptAt) {
      let worstMint = ''; let worstMark = 1.05;
      for (const [mint, h] of state.positions) {
        const t = tracks.get(mint);
        if (!t || (t.lane !== 5 && t.lane !== 3) || pendingSell.has(mint)) continue;
        const cost = Number(h.cost_lamports) / LAMPORTS;
        const mm = cost > 0 ? sellQuote(mint, h.token_amount) / cost : 0;
        if (mm < worstMark) { worstMark = mm; worstMint = mint; }
      }
      if (worstMint) {
        const h = state.positions.get(worstMint)!;
        if (queueSell(worstMint, h.token_amount)) {
          const t = track(worstMint, slot);
          t.exitedAt = slot; t.enteredAt = -1;
          committed.delete(worstMint);
        }
      }
    }
    for (const cand of candidates) {
      if (committed.size >= p.maxPositions) break;
      if (free <= equity * p.cashReserveFrac) break;
      const lane = cand.score >= 0 ? 1 : cand.score >= -1.05 ? 2
        : cand.score >= -1.5 ? 5 : cand.score >= -2.5 ? 3 : 4;
      if (lane === 5) {
        let probes = 0;
        for (const m of committed) if (tracks.get(m)?.lane === 5) probes++;
        if (probes >= p.probeMaxConc) continue;
        // Idle-cash funding only: never take the cash a momentum seed needs.
        if (free - p.probeFrac * equity <= equity * p.probeCashFrac) continue;
      }
      const t = tracks.get(cand.mint)!;
      const boost = winnerReentry(t) ? p.reentryBoost : 1;
      const want =
        lane === 5 ? Math.max(0.03, p.probeFrac * equity)
        : lane === 4 ? Math.max(0.03, p.snipCapFrac * equity)
        : lane === 3 ? Math.max(0.05, p.guardCapFrac * equity)
        : lane === 2 ? Math.max(0.05,
            (equity >= 30 ? p.breadthLateFrac : p.breadthFrac) * equity) * boost
        : Math.max(p.seedFloor, effSeedFrac * brake * equity) * boost;
      if (queueBuy(cand.mint, want, lane) && lane === 5) {
        tracks.get(cand.mint)!.probeDone = true;
        lastProbeAt = slot;
      }
    }

    return orders;
  };
}
