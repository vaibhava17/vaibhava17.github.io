---
title: "Living with a weekly model limit"
date: 2026-12-06
updated: 2026-12-07
type: blog
tags: [AI agents, LLM ops, rate limiting, multi-agent systems, reliability]
summary: My agent team runs on a shared weekly usage window, not a per-token bill. What happens when six agents want the good model on the same day, a false alarm that looked exactly like running out, and the priority lane I built for the one thing that is actually urgent.
image: /writing/living-with-a-weekly-model-limit/og.png
---

This is for anyone running AI agents on a subscription instead of per-token API billing. It covers how I pace a shared weekly limit across a team of agents, a false alarm that looked exactly like running dry, and the one priority lane that is allowed to skip the queue.

Most advice about running AI agents assumes you pay per token, and the only question is how much it costs. My team doesn't work that way. It runs mostly on a subscription with a weekly usage window, shared across every agent I run. That turns the problem from "how much does this cost" into "who gets the good model this week, and when." I wrote about the [architecture of this team](/writing/joji-running-a-team-of-ai-agents/) earlier. This is about the part that architecture alone didn't solve.

## A shared clock, not a shared wallet

Six-odd agents pull from one weekly allowance. Early on there was no pacing at all: whoever ran first got full capacity, and if two or three agents had a busy morning, the week's budget could be most of the way gone by Tuesday. Everything after that ran on a weaker fallback model until the window reset, including things that genuinely needed the better one.

The fix sounds obvious written down and took longer than it should have to see: spread the usage across the week instead of letting the first users spend it. A small pacing script checks how much of the window is used and how much time is left in it, and slows non-urgent work down when it's running ahead of schedule. Nothing clever, just a rate limiter applied to a human problem instead of a server one.

![Design: a straight pace line across the week, a slack band around it, and the window re-checked every 5 hours, with one priority lane marked separately](/writing/living-with-a-weekly-model-limit/pacing-week.svg)
*Design: the pace line across the week, the slack band it's allowed to drift inside, and the 5-hour check that keeps it honest.*

Two numbers drive the whole gate: how far through the week the clock is, and how far through the budget I am. The gate compares the two on a schedule short enough to catch drift early, instead of waiting for a daily or weekly rollup to notice it.

## What running ahead of pace actually looks like

The chart below is an illustration, not a read-out of the real system; the shape is real, the numbers are not.

![Illustration, not real usage data: an example usage curve that runs ahead of the pace line and then holds flat until the schedule catches up](/writing/living-with-a-weekly-model-limit/usage-curve-illustration.svg)
*Illustration only, not real usage numbers: a usage curve pulls ahead of the pace line midweek and gets held flat until pace and actual line back up.*

That flat segment is the whole point of the gate. Non-urgent work doesn't get refused, it gets paused, and it resumes automatically once the schedule and the actual spend agree again. The agent doing that work sees a slower week, not an error.

## The alarm that wasn't a budget problem

One morning every agent started falling back to a weaker model at the same time, which looks exactly like hitting the wall. I assumed that and almost left it to reset itself. It wasn't that. The service that holds the live connection to the model provider was reusing an old authentication token that had quietly gone stale, so every request was being refused outright, and each agent's own retry logic read "refused" as "out of quota" and switched models to keep moving. Restarting that one service fixed it in under a minute, once I found it.

The lesson I actually took from it: a fallback is not proof of anything. It's a symptom with at least two different causes, "you're out of budget" and "something upstream is broken and lying to you about why," and they need opposite responses. One means wait it out. The other means go look at what's actually failing. I now treat every unexplained batch of fallbacks as the second case first, because it's the one that's fixable in a minute instead of a day.

## A priority lane, used on purpose

Pacing non-urgent work down is only fair if urgent work can still get through. So there's exactly one lane that skips the pace, and it only opens when I say so, explicitly, for one task. An agent can't decide its own work is urgent and bump itself past the queue; it has no priority to raise. That's not a technical limitation, it's deliberate: the moment agents can self-prioritize, the lane stops meaning anything, because everything looks urgent from inside the task that's doing it.

The same rule applies past the model call. Something I mark as genuinely urgent stays urgent through every later step, the review, the staging deploy, the production check, not just the first one. A task that skips the queue to get written and then waits a day to be reviewed hasn't actually skipped anything.

## Fallback is a way to keep moving, not an equal option

When the window does run dry mid-task, there's a chain of fallback options behind the main model, each weaker and cheaper than the last, each with its own hard cap on what it's allowed to spend per day so a stuck loop can't run up a bill unsupervised.

![Design: the fallback order when the weekly window runs dry — main subscription, then a second subscription on the same model, then a cheaper model with its own daily cap, until the week resets](/writing/living-with-a-weekly-model-limit/fallback-order.svg)
*Design: main subscription first, a second subscription on the same model next, a cheaper capped model last, until the week resets.*

But a weaker model's output is not equivalent output. The rule I added after watching it happen once: nothing merges, ships, or gets sent to me as "done" while it was produced on a fallback. It can draft, investigate, and write a first pass. Finishing anything that matters waits for the model that's actually good at finishing things.

I also added a way to see, at a glance, how much of the week's allowance is left and to switch to a second subscription if the first one runs dry, instead of finding out by watching work quietly get worse. Visibility turned out to matter almost as much as the pacing itself: most of the bad weeks weren't caused by using too much, they were caused by not knowing how much was left until it was already gone.

## What this is really about

None of this is really a token problem. It's the same problem as giving a team of people one shared piece of equipment: someone has to decide the order, someone has to notice when the queue is wrong, and the rule that makes it fair ("you can't promote your own work") is more important than the rule that makes it efficient. Treating a model subscription the same way I'd treat a scarce piece of shared infrastructure, with pacing, a real priority lane, and a lot more visibility than I started with, has been a better mental model than treating it as a bill to minimize.

## FAQ

### What is a "weekly model limit" and why does it matter for a team of AI agents?
It's a subscription that resets on a weekly usage window instead of billing per token. It matters once more than one agent shares it: without pacing, whoever runs first can spend most of the week's capacity before anyone else gets a turn.

### How do you decide which agent gets the good model first?
Nobody decides per-request. A pacing gate compares how far through the week the clock is against how far through the budget I am, and slows non-urgent work down automatically when it's running ahead of that schedule.

### Does the usage chart in this post use real numbers from your system?
No. It's explicitly labeled an illustration: the shape (usage running ahead of pace, then held flat until it catches up) is real behavior, the axis values are not actual figures from the live system.

### What happens when the weekly window runs out completely mid-task?
It falls back through a fixed order: a second subscription on the same model, then a cheaper model with its own hard daily cap. Fallback output can draft and investigate, but nothing ships or is marked done while it was produced on a fallback.

### How is the priority lane different from an agent just deciding its own work is urgent?
An agent has no way to raise its own priority. The lane only opens when I say so, explicitly, for one task, and that task's priority holds through every later step, not just the model call. Letting agents self-prioritize would make the lane meaningless, since every task looks urgent from inside itself.
