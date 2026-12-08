---
title: "Living with a weekly model limit"
date: 2026-12-06
updated: 2026-12-08
type: blog
tags: [AI agents, LLM ops, rate limiting, multi-agent systems, reliability]
summary: My agent team shares one weekly model subscription, not a per-token bill. The week I didn't pace it, it ran out a day early. The week I did, it used nearly all of it without running out. How the pace gate works, the priority lane, and two outages that looked like running out but weren't.
image: /writing/living-with-a-weekly-model-limit/og.png
---

**The short version**

- A team of AI agents shares **one** subscription with a weekly usage window. No per-token bill, just a clock.
- Without pacing, the week **ran out a day early**, and everything after that ran on a weaker, paid fallback.
- With a simple pace gate, the next week **used nearly all of it and never ran out**.
- Two of my worst "we ran out" moments **weren't the budget at all**.

Most advice about running AI agents assumes you pay per token, and the only question is how much it costs. My team doesn't work that way. That turns the problem from "how much does this cost" into "**who gets the good model this week, and when**." I wrote about the [architecture of this team](/writing/joji-running-a-team-of-ai-agents/) earlier. This is about the part the architecture alone didn't solve.

## A shared clock, not a shared wallet

Early on there was no pacing: whoever ran first got full capacity. If two or three agents had a busy morning, most of the week was gone before midweek, and the rest of the week ran on a weaker fallback model, including work that genuinely needed the better one.

|                            | Week without pacing          | Week with the pace gate |
| -------------------------- | ---------------------------- | ----------------------- |
| Ran out?                   | Yes, a day early             | No                      |
| Work on the fallback model | Most of the last day         | Almost none             |
| Paid fallback cost         | Hit its daily cap            | A rounding error        |
| Felt like                  | A great Monday, a bad Sunday | A steady week           |

![Two weeks on one shared limit: the unpaced week ran out a day early; the paced week used nearly all of it without running out](/writing/living-with-a-weekly-model-limit/weeks-real.svg)
_The shape is traced from two real weeks of my setup. Exact values are left out on purpose._

Both lines end in about the same place. The difference is **when**: one hit the ceiling with a day still to go, the other hugged the even-pace line and finished just under it.

## What the gate actually does

It's one small script and three rules. Nothing clever, just a rate limiter applied to a human problem instead of a server one.

1. **Compare two numbers before any task starts:** how far through the week the clock is, and how far through the limit I am.
2. **Non-urgent work waits** when usage runs ahead of the clock plus a bit of slack. It doesn't fail. It resumes on its own once the clock catches up, so the agent sees a slower week, not an error.
3. **A short-window check on top:** the subscription also has a few-hours window, so new work waits when that one is nearly full, even if the week looks fine.

## One priority lane, opened on purpose

Pacing is only fair if urgent work can still get through. So there's exactly **one** lane that skips the pace:

- **Only I can open it**, for one named task. An agent can't mark its own work urgent. The moment agents can self-prioritize, the lane means nothing, because everything looks urgent from inside the task doing it.
- **It holds through every later step:** review, staging, the production check. A task that skips the queue to get written and then waits a day for review hasn't skipped anything.
- **It costs something.** The spike on the blue line's first day is one deadline task on that lane. The gate then spread the rest of the week evenly over the remaining days.

## Two outages that looked like running out

**The stale login.** One morning every agent fell back to the weaker model at the same time, which looks exactly like hitting the limit. It wasn't. The service holding the connection was using a login token that had quietly gone stale, so every request was refused, and each agent read "refused" as "out of quota". Restarting that one service fixed it in under a minute, once I found it.

**The switch that turned itself off.** My backup subscription is meant to stay on while the main one is spent. A safety rule switched it off whenever the main account's short window reset, without checking that its **weekly** window was still empty. With both off, my chat agent quietly fell to the paid fallback and burned through that day's cap in about an hour. The fix was one condition: don't switch off while the main week is still used up.

The lesson from both: **a fallback is a symptom, not a diagnosis.** "Out of budget" means wait. "Something upstream is broken" means go look now. I check the second one first, because it's the one I can fix in a minute instead of waiting a day.

## The fallback order

![The fallback order: main subscription, second subscription, another vendor's coding plan, cheap model with a hard daily cap](/writing/living-with-a-weekly-model-limit/fallback-order.svg)
_Each step only runs when the one above can't answer. Every paid step has a hard daily cap, so a stuck loop can't run up a bill unsupervised._

One rule matters more than the order: **nothing merges, ships or is called "done" while it was made on a fallback.** A weaker model can draft and investigate. Finishing waits for the model that's actually good at finishing things.

## If you run agents on a subscription

- **Pace by the clock, not the bill.** Before every task, compare "how much of the week is gone" with "how much is used".
- **Keep one priority lane, and don't let agents open it.**
- **Cap every fallback per day, in money.** A stuck loop on a cheap model is still a bill.
- **Make "how much is left" visible.** Most of my bad weeks weren't overspending. They were not knowing until it was gone.

None of this is really a token problem. It's the same as a team sharing one expensive machine: someone decides the order, someone notices when the queue is wrong, and the rule that makes it fair ("you can't promote your own work") matters more than the rule that makes it efficient.

## FAQ

### What is a weekly model limit?

A subscription that gives you a usage window that resets weekly, instead of billing per token. Once several agents share it, whoever runs first can spend most of the week before anyone else gets a turn.

### Are the charts real?

The usage chart's shape is traced from two real weeks of my setup, with the exact values left out on purpose. The fallback-order chart is a diagram of the setup.

### How does the pace gate decide?

Before a task starts, it compares how far through the week the clock is with how far through the limit I am, plus some slack. Ahead of pace, non-urgent work waits and resumes on its own later.

### What happens when everything runs out?

It walks down the fallback order: a second subscription, another vendor's coding plan, then a cheap model with a hard daily cap. Fallback output can draft, but it never ships.

### Can an agent skip the queue?

No. Only I can open the priority lane, for one named task, and it then holds through review and deploy.
