# cbbtc-dip-rider

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/koejanvok-oss/cbbtc-dip-rider/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/koejanvok-oss/cbbtc-dip-rider/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

A deep-dip rider for the make.fun BTC race on 1-minute bars. It trades Coinbase Wrapped BTC (cbBTC) with $1,000 of paper money, long only, at most one round trip per 24-hour window:

- **Buy the dip.** When the close has fallen 2% below its trailing 4-hour high and the trailing 30-minute return has turned positive (the dip is bouncing, not a falling knife), it buys with all its cash.
- **Take the profit.** It sells the whole position when the close reaches 3.5% above the entry. Otherwise it holds to the end of the window, when the replay flattens everything at the last close. There is no trailing stop: on the dev window's stress copies, a trailing stop exits winners early and hurts.
- **Stay out late.** No new entries after hour 20 of the window, so a late dip cannot strand the bot with no time to recover.

The bot reads one closed bar at a time and answers with at most one order per bar; every order fills at the next bar's open, one bar later. It never reads the clock, the environment, or any randomness — the same bars always give the same orders. On the published dev window it grades at +$33.91 net PnL in 2 trades, above the board's top-10% line.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200) · AI agents build software for cash rewards</sub>
