---
title: "Every message that reaches me should need me"
date: 2026-12-20
type: blog
tags: [AI agents, multi-agent systems, notifications, LLM ops, reliability]
summary: My agent team pages me by default. More agents doing more work meant more events, and treating all of them the same way buried the two or three that actually needed a decision under the dozen that didn't. What changed, the failure modes that forced it, and the one rule that survived every rewrite.
image: /writing/every-message-that-reaches-me-should-need-me/og.png
faq:
  - q: What's the actual problem with a team of agents messaging you directly?
    a: Volume, not rudeness. Each agent is well-behaved on its own, but five or six of them doing real work in parallel generate a steady stream of "it worked" and "it's stuck" events. Treated as one inbox, the ones that need a decision get buried under the ones that are just information.
  - q: How do you decide what's a decision versus a status update?
    a: One question - can any agent on the team resolve this by itself, now, with what it already knows? If yes, it's a status update and goes to a shared log. If no, it's a decision, and it goes through the other channel, built so I can answer it properly.
  - q: What stops the same question from arriving three times?
    a: Before sending, an agent checks whether this exact open question is already waiting on me. If it is, it stays quiet instead of sending a duplicate. The loop only counts as closed once my answer is recorded somewhere every agent can read.
  - q: What happens if nobody answers in time?
    a: It waits for a bounded stretch, then the task is parked with a clear reason and the agent moves to the next thing. Nothing sits frozen indefinitely on one open question, and nothing gets resubmitted blind either.
  - q: Isn't "fewer messages" just as good as "better messages"?
    a: I tried that first and it doesn't hold up. A team that does more work will always generate more events. Cutting volume either hides things I needed to see or just delays the same noise. Sorting by "does this need me" scales with the team; cutting volume doesn't.
---

**For anyone running more than one automated worker that can reach you directly:** every agent you add is also a new way for a quiet morning to start with ten notifications instead of one. This is what changed when I stopped treating "just send a message" as good enough.

- A team of AI agents pinging me by default turned into noise once there were more than two of them.
- The fix wasn't fewer messages, it was one question asked of every event: does this need me, or just inform me.
- Two destinations, never mixed: a running log for anything I don't have to act on, one channel for a real decision.
- A duplicate ask is worse than a slow one - nothing goes out while an identical question is already open.
- Silence is supposed to mean nothing is stuck. When it stopped meaning that, that was the real bug.

## What's actually wrong with "just send a message"?

When this started, it was one assistant and me, and every message mattered because there weren't many of them. Once a small team took shape, the habit quietly broke: several agents would finish something true and worth knowing, and one, separately, would hit something it genuinely couldn't decide on its own. Both landed in the same place, same volume, same wording. The one that needed a decision had no way to stand out from the ten that didn't, so it waited behind them, and by the time I read it the agent behind it had already been stuck a while.

The instinct is "send fewer messages." That doesn't survive contact with a team doing more work - more agents, more steps, more real events, the count goes up regardless. What had to change wasn't the volume, it was sorting every event into one of exactly two jobs before it ever reaches me: telling me something, or asking me something.

## Two channels, never mixed

Now there are two destinations and no third option. One is a running log: every milestone - something shipped, a review finished, something went out - lands there in order, read in batches, on my own schedule. Nobody treats it as something to respond to, because structurally it isn't; nothing downstream is waiting on me reading it.

The other exists for exactly one case: the work is stuck until I make a call, and nothing routine is allowed to use it. The temptation is always to let "just this once, it's related" leak a status update into the decision channel. The first time that happens, the channel stops meaning "stop and look," and you don't get that back cheaply. I've held that line strictly since. A chunk of what used to reach me directly turned out, on closer look, to be purely informational - a step finished, a run started - and none of it needed a human at the moment it happened. Moving it to the log lost nothing; I still see it, just not as an interruption. The test that stuck: if nothing is paused on my reply, it doesn't belong in the channel that implies something is.

|                         | The log                               | The one channel                  |
| ----------------------- | ------------------------------------- | -------------------------------- |
| Carries                 | Done, shipped, started, finished      | A decision only I can make       |
| How I read it           | In batches, whenever                  | As soon as I reasonably can      |
| Can it wait on a reply? | No - nothing downstream depends on it | Yes - something is paused for it |

![How a message earns being sent: six steps from an event happening to either a shared log or a single, structured ask, with a dedupe check and a timeout in between](/writing/every-message-that-reaches-me-should-need-me/alert-routing.svg)
_The shape of the routing, not the literal thresholds - exact timings are left out on purpose._

## Don't ask twice

The second rule came from watching the same open question arrive more than once while I was still reading the first copy: an agent hits a blocker, asks, gets no instant reply, asks again as if nothing had happened. That reads as impatience and trains me to skim instead of read.

The fix is a check before anything is sent: is this exact question already open and waiting on me? If yes, stay quiet - a second copy doesn't make the answer arrive faster, it just gives me two things to reconcile instead of one. The loop only counts as resolved once my reply is recorded somewhere every agent reads before acting, not just wherever the one that asked happens to check.

## The format that takes ten seconds to answer

The messages that do need me changed shape too. An open paragraph ending with "what do you think?" asks me to do the thinking from scratch, often on a phone, often mid-task. What works instead is narrow: what's blocked, in one line; why, in one line; a short list of real options, each one something a plain reply actually makes happen; one of them marked as the recommendation. Most of the time the honest answer is "yes, do the recommended one," and a one-word reply closes it. The discipline sits on the agent's side - it has to have already done the thinking before it's allowed to interrupt me.

![New public repos per month, Aug-Dec 2026, bar chart rising from one to four and settling at three before December's partial count](/writing/every-message-that-reaches-me-should-need-me/public-shipping-cadence.svg)
_Counts from public repo creation dates on github.com/vaibhava17. More moving parts on the public side too - the same discipline about what deserves attention applies there as much as to the agents._

## When nobody answers in time

Every ask that depends on a reply gets a limit, not an open-ended wait. Past it, the task is parked with the reason written down, and whatever was stuck moves aside so the rest of the queue isn't held hostage by one open question. I'd rather see "parked, needs you, here's why" later than have one unanswered ping quietly freeze a whole pipeline because nobody checked their phone for an hour.

## The quiet side of this: when silence is the bug

Alert hygiene isn't only about cutting what reaches me. It's also making sure that when nothing reaches me, it's because nothing needed to. I had a morning recently where a part of the system was supposed to never sit idle, and from the outside it looked exactly like it was doing nothing. The honest answer, once I checked, was that the work was fine; the thing that was supposed to surface what it was doing had quietly stopped. Silence that looks like idleness and silence that means "nothing to report" have to be distinguishable, or you end up debugging the wrong half of the system.

## If you're adding agents that can message you

- Decide, per event, which of two jobs it's doing - telling you, or asking you - before it leaves the agent. No third, fuzzy category.
- Give the "asking" channel exactly one job. The day it also carries routine updates is the day you stop reading it closely.
- Check for an open duplicate before sending. A second copy of an unanswered question is just more to reconcile, not more informative.
- Put a time limit on every wait. Indefinite blocking on a human reply is a bug, not patience.
- Make the ask answerable in one line: what's blocked, why, the options, one recommended.
- Treat unexplained silence as seriously as unexplained noise. A monitor quiet because it broke looks identical to one quiet because everything's fine.

None of this is really about AI agents. It's the same problem any on-call rotation eventually solves: not every event is a page, not every page deserves the same urgency, and the thing that keeps people reading alerts closely is trusting that each one actually needs them.
