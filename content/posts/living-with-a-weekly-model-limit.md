---
title: "Living with a weekly model limit"
date: 2026-12-06
updated: 2026-12-08
type: blog
tags: [AI agents, LLM ops, rate limiting, multi-agent systems, reliability]
summary: Eight agents share one weekly model subscription. The week I didn't pace it, it ran dry on Sunday night and the fallback bill hit $9.59 in a day. The week I did, it ended at 97% with no dry day. Here are the numbers, the gate, and the two outages that looked like running out but weren't.
image: /writing/living-with-a-weekly-model-limit/og.png
---

**The short version**

- 8 AI agents share **one** subscription with a weekly usage window. No per-token bill, just a clock.
- Week of 24 Nov, no pacing: **100% used by Sunday night**, then 3 days of fallback costing **$5.24, $9.59 and $5.37**.
- Week of 1 Dec, pace gate on: **97% used with 5% of the week left**, **zero** runs on the fallback model from Tuesday to Sunday.
- Two of my worst "we ran out" moments weren't budget at all. One took **under a minute** to fix, the other burned **$5.34 in one hour**.

## The numbers

|                           | 24 Nov week (no pacing) | 1 Dec week (pace gate)                |
| ------------------------- | ----------------------- | ------------------------------------- |
| Used at the end           | 100%, a day early       | 97%                                   |
| Days the week was empty   | 1 (Sun night to Mon)    | 0                                     |
| Fallback spend, worst day | $9.59                   | $5.62 (a routing bug, not the budget) |
| Agent runs that fell back | 11                      | 0 (Tue to Sun)                        |
| Agent runs per day        | 31 to 89                | 19 to 56                              |

![Two real weeks: the unpaced week ran dry Sunday night; the paced week ended at 97% with 5% of the week left](/writing/living-with-a-weekly-model-limit/weeks-real.svg)
_Real data from my agent system's daily log, read at 22:15 every day._

Both lines end in about the same place. The difference is **when**: the red week hit 100% with a day still to go, so everything after that ran on a weaker model. The blue week hugged the line and used almost all of it without ever running out.

## What the gate actually does

It is one small script and three rules:

1. **Compare two numbers every time a task wants to start:** % of the week gone vs % of the limit used.
2. **Non-urgent work waits** when usage runs ahead of the week plus some slack (slack × 1.5 since 6 Dec). It doesn't fail; it resumes once the clock catches up.
3. **A 5-hour check** on top: if the short window is over 75% used, new work waits even when the week looks fine.

That's it. No forecasting, no model. The blue line's day-1 spike (26% in 15 hours) is the priority lane at work, which is the next section.

## One priority lane, opened on purpose

The pace would be unfair if urgent work couldn't get through. So there is exactly **one** lane that skips it:

- Only **I** can open it, for **one** named task. Agents can't mark their own work urgent.
- It stays open through every later step (review, staging, prod check), not just the first model call.
- It's expensive: on 1 Dec a deadline task used **26% of the week in its first 15 hours**. That's the trade I chose, and the gate spread the remaining 74% over the next 6 days.

## Two outages that looked like running out

**1. The stale login (fixed in under a minute).** One morning every agent fell back at once, which looked exactly like hitting the limit. It wasn't: the service holding the connection had a stale login token, every request was refused, and each agent read "refused" as "out of quota". One restart fixed it.

**2. The switch that turned itself off ($5.34 in one hour, 8 Dec).** My backup subscription is meant to stay on while the main one is spent. A safety rule switched it off whenever the main account's **5-hour** window reset, without checking that its **weekly** window was still at 100%. With both off, my chat agent fell to the cheap model: **74 calls in one hour, about 95k tokens of context each, ~7M tokens, $5.34** against a $5 daily cap. The fix was one condition: don't switch off while the main week is ≥98% used.

The lesson from both: **a fallback is a symptom, not a diagnosis.** "Out of budget" means wait. "Something upstream is broken" means go look now. I check the second one first, because it's the one I can fix in a minute.

![Fallback model spend per day, 26 Nov to 7 Dec: spikes only on the dry-week days and one misrouting day](/writing/living-with-a-weekly-model-limit/fallback-spend.svg)
_The cap does its job: even on the worst day the cheap model stops around $5 per pool._

## The fallback order

![The fallback order: main subscription, second subscription, another vendor's coding plan, cheap model capped at $5 a day](/writing/living-with-a-weekly-model-limit/fallback-order.svg)
_Since 8 Dec there's a third step: another vendor's coding plan with its own weekly window, before the cheap model._

One rule matters more than the order: **nothing merges, ships or is called "done" while it was made on a fallback.** A weaker model can draft and investigate. Finishing waits for the good one.

## If you run agents on a subscription

- **Pace by the clock, not by the bill.** Compare "% of week gone" with "% used" before every task.
- **Give yourself one priority lane** and don't let agents open it.
- **Cap every fallback per day**, in money. A stuck loop on a cheap model is still a bill.
- **Make "how much is left" visible.** Most bad weeks weren't overspending, they were not knowing until it was gone.

## FAQ

### What is a weekly model limit?

A subscription that gives you a usage window that resets weekly, instead of billing per token. With several agents on it, whoever runs first can spend most of the week before anyone else gets a turn.

### Are the charts real?

Yes. Both charts come from my agent system's daily log (one reading per day at 22:15 IST). The fallback-order chart is a diagram of the setup.

### How does the pace gate decide?

Before a task starts it compares % of the week gone with % of the limit used, plus a slack margin. Ahead of pace: non-urgent work waits. A separate 5-hour check holds new work when the short window is over 75%.

### What happens when everything runs out?

It walks down the fallback order: second subscription, another vendor's coding plan, then a cheap model with a hard $5 daily cap. Fallback output can draft but never ships.

### Can an agent skip the queue?

No. Only I can open the priority lane, for one named task, and it then holds through review and deploy.
