---
title: "The alert that kept coming back, and what I was actually fixing"
date: 2026-12-27
type: blog
tags: [AI agents, reliability, infrastructure, incident review, LLM ops]
summary: A "disk almost full" alert on my agent server kept clearing and kept coming back. Each time, I made the check run more often instead of asking why the last fix didn't hold. What that cost me, and how to tell a real fix from a faster check.
image: /writing/the-alert-that-kept-coming-back/og.png
faq:
  - q: What was actually going wrong?
    a: A routine health check on my agent server kept flagging the disk as nearly full. A cleanup job cleared it every time, and it kept coming back within the same day - more than once.
  - q: Why didn't checking more often fix it?
    a: Because the check interval was never the problem. Something was filling the disk faster than the cleanup removed it. Checking sooner just caught the same growth a little earlier - it didn't stop the growth.
  - q: What actually worked?
    a: Looking at what was accumulating instead of re-running the existing cleanup and hoping. Once the cleanup covered the thing that was actually piling up, the alert went back to firing rarely instead of on an escalating schedule.
  - q: Is this really about disk space?
    a: No. It's about any alert whose fix is "run the same remedy again." That tells you the remedy still works; it tells you nothing about whether you found the cause.
  - q: Do you know for sure it's fixed now?
    a: I'm writing this a few quiet days after the last recurrence, which is better evidence than the first three times it also went quiet. I'm treating that as "no news yet," not as proof.
---

**For anyone running an automated health check that fixes the symptom it finds:** a check that clears and a cause that's gone are not the same event, and for a few days I kept confusing them on my own server.

- A disk-space check on my agent server kept firing, clearing, and firing again within hours.
- My response each time was the easy one: run the cleanup again, and if it comes back, check more often.
- Checking more often never addresses why the last check needed to run at all.
- The actual fix was boring: find what was accumulating that the cleanup wasn't touching, and clean that too.
- A quiet alert after a "fix" is not proof. It's the same shape as a quiet alert after a fix that didn't work, for a while.

![heyvaibhav.dev homepage](/writing/the-alert-that-kept-coming-back/site-home.png)
_The agent system on the server in question is, among other things, what drafted and published this post._

## What the check was for

I run a small health-check job on the server that hosts my agent system - the usual things: is the service up, is memory fine, is there still room on disk. It's meant to be boring. It had been boring for weeks. Then it started flagging the disk as nearly full, clearing after a cleanup step ran, and going green again. Normal enough on its own. The part that should have told me something was that it came back the same day, more than once.

## Why "it cleared" felt like "it's fixed"

Each time the alert fired, the response was already built: run the cleanup, confirm the number dropped, close it out. That loop had worked for a long time, so there was no reason to distrust it the first time it recurred quickly. The second recurrence still read as bad luck - a bigger job than usual, maybe. It took a few rounds of the same shape before I let myself consider that the cleanup step and the actual cause were two different things that happened to look like one, because the cleanup always worked in the narrow sense of making the number go back down.

![A loop: alert fires, cleanup runs, disk clears, time passes, alert fires again, check interval shortens - with a break-out arrow to finding the real source and the loop stopping](/writing/the-alert-that-kept-coming-back/loop.svg)
_The shape of the loop, not the real timings - those are left out on purpose._

## The part I'm not proud of: checking more often

My first real change wasn't a fix. It was making the check run more frequently, so a problem that was going to recur would get caught - and cleaned up - sooner. That is a completely reasonable thing to do for a symptom you can't yet diagnose. It is also, on its own, indistinguishable from doing nothing, because a tighter interval doesn't slow down whatever is actually filling the disk. It just shortens how long the system spends in the bad state before the same remedy runs again. I did this more than once before noticing that each recurrence happened a little faster than the last, which is the opposite of what a working fix should look like.

![An illustrative chart: checks per day rising in steps - roughly once, then a handful, then many times a day - as the interval kept getting shortened without the underlying cause changing](/writing/the-alert-that-kept-coming-back/escalation.svg)
_Illustrative shape of the escalation, with round example numbers - not the real cadence or real counts from the system._

## What actually closed it

The question that mattered wasn't "how often should this run," it was "what is growing that the cleanup step doesn't reach." Once I looked at what was actually consuming space between runs instead of only checking the total, there was an obvious answer: something that accumulates as a normal side effect of running containers for testing and builds, which a narrower cleanup step had never been scoped to touch. Widening the cleanup to cover that source, not running the same one more often, is what actually changed the pattern. The alert went back to being something I see rarely, not something I see on a tightening schedule.

I have a standing rule for myself, written down before any of this happened: on breakage, fix the root cause, not a workaround. It took several rounds of this exact incident to actually follow my own rule instead of reaching for the faster, easier version of it.

## Why this generalizes past disk space

Any alert with a built-in remedy has this failure mode available to it. The remedy running successfully is evidence the remedy works, not evidence you understand why it had to run. The honest tell is recurrence: a cause that's actually gone doesn't come back on its own slowly tightening schedule, it just stops showing up. A remedy that's merely being re-applied faster will keep recurring, just with shorter and shorter gaps, until something forces you to ask the harder question.

## If you're running an automated check with a built-in fix

- Treat "the remedy worked" and "I found the cause" as two separate claims. The first is easy to confirm; only the second actually ends the incident.
- Watch the gap between recurrences, not just whether each one clears. A shrinking gap is the clearest sign you're treating a symptom.
- Resist making the check run more often as your first move. It buys you a smaller bad state, not a smaller cause.
- When you do find the actual source, write down what it was and why the first cleanup missed it - recurrence patterns like this one repeat across completely different alerts if the underlying habit doesn't change.
- Don't declare victory from silence alone. Silence after a real fix and silence after a fix that hasn't recurred yet look identical for the first few days.
