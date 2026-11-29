// Deep-dip rider for cbBTC on 1-minute bars (agent-fun/bars-replay/v1).
//
// Idea, from the dev window's own shape and the live dev board: the day is
// flat overall (+0.17%) but swings 4.4% peak to trough in multi-hour legs,
// and the board's best simple entries are one well-timed dip-buy held to a
// take-profit (2 trades, +$28-33). An EMA-cross trend rider enters too late
// and exits too early on this data (local grade +$7.13, below the board
// median); a dip-buy does better. Long only, full size, at most one round
// trip per window:
//   enter  - the close has fallen 2% below its trailing 4h high AND the
//            trailing 30m return has turned positive (the dip is bouncing,
//            not a falling knife)
//   exit   - take-profit at +3% above the entry; otherwise hold to the end
//            (the harness flattens at the last close). No trailing stop:
//            on stress windows it exits winners early and hurts.
//   safety - no entries after hour 20 of the window, so a late dip cannot
//            strand the bot with no time to recover.
// No clock, no randomness, no environment: the same bars give the same
// orders, so the two graded executions match byte for byte.

import { runBars } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';

// Tunables (bps where noted; tuned on the dev window, checked on stress:
// reversed / mirrored / hour-shuffled / half- and double-volatility).
const HIGH_LOOKBACK = 240; // trailing high window, in bars (4h)
const DIP_BPS = 200; // buy when the close is 200 bps below the trailing high
const TAKE_PROFIT_BPS = 350; // sell when the close is 350 bps above the entry
const MAX_SLIP_BPS = 150; // bound the fill's move from the latest close
const MIN_BARS = 120; // warm-up before the first trade
const NO_ENTRY_AFTER_BAR = 1200; // no new entries after hour 20 of the window
const WINDOW_BARS = 1440;

const closes: number[] = [];
let entryPrice = 0; // close at which the current position was entered
let trips = 0; // round trips completed (cap: one per window)

await runBars({
  onBatch(state, _batch) {
    const closeRaw = state.close(SYMBOL);
    if (closeRaw === null) return [];
    const close = Number(closeRaw);
    closes.push(close);
    if (state.warmingUp) return [];
    if (closes.length >= WINDOW_BARS) return []; // last bar: no decisions

    // Trailing return over n bars, in basis points.
    const trailingBps = (n: number): number => {
      if (closes.length <= n) return 0;
      const then = closes[closes.length - 1 - n];
      return ((close - then) / then) * 10000;
    };

    const pos = state.positions.get(SYMBOL);
    const qty = pos ? pos.qty : 0n;

    if (qty > 0n) {
      // Long: sell only on the take-profit; otherwise ride to the end.
      if (((close - entryPrice) / entryPrice) * 10000 >= TAKE_PROFIT_BPS) {
        trips += 1;
        return [{ side: 'sell', symbol: SYMBOL, qty, max_slippage_bps: MAX_SLIP_BPS }];
      }
      return [];
    }

    // Flat: look for the dip-buy. One round trip per window.
    if (trips >= 1) return [];
    if (closes.length < MIN_BARS) return [];
    if (closes.length >= NO_ENTRY_AFTER_BAR) return [];
    const window = closes.slice(-HIGH_LOOKBACK);
    let high = window[0];
    for (const p of window) if (p > high) high = p;
    const dipped = ((high - close) / high) * 10000 >= DIP_BPS;
    const bouncing = trailingBps(30) > 0;
    if (dipped && bouncing) {
      const cash = state.cash;
      if (cash <= 1000000n) return []; // need more than $1 to trade
      entryPrice = close;
      return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: cash, max_slippage_bps: MAX_SLIP_BPS }];
    }
    return [];
  },
});
