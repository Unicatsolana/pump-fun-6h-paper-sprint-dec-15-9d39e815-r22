// entry22: wiring for the concentrated-sizing strategy in
// strategy.ts. Pump.fun 6H Paper Sprint (Dec 15), entry e22.
// Wiring only: all trading decisions live in strategy.ts, handed
// to the kit SDK shim in vendor/makefun-bot.ts. Entry 22 keeps
// entry 21's lane machine and changes five numbers: seed target
// 0.38 of equity (early 0.52), bank rungs take 0.25 of the
// position, breadth target 5, wave-extra mints zero. The dev
// cutoff holds 3.8 SOL per mint against our 0.72; this entry
// puts more size in fewer mints for the forward 6h window.
// See strategy.ts and TEST_RESULTS.md.
// No clock, environment, randomness, or network reads anywhere,
// so the same batch sequence always produces the same orders.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot({ onBatch: createStrategy(DEFAULT_PARAMS) });
