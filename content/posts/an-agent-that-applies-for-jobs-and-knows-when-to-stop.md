---
title: An agent that applies for jobs, and knows when to stop
date: 2026-12-13
type: blog
tags: [AI agents, automation, job search, LLM ops, safety]
summary: I let an agent on my team find, score and submit job applications on my behalf. This is where its autonomy ends, why, and what broke the first time it tried to tell me "submitted" when nothing actually went through.
image: /writing/an-agent-that-applies-for-jobs-and-knows-when-to-stop/og.png
faq:
  - q: What does this agent actually do, versus just drafting a resume?
    a: It runs the whole loop. It finds postings, checks them against what I've already applied to, scores the fit, tailors a resume, and fills out the application form on the company's own site. Drafting was the easy 20%.
  - q: How does it decide when it's allowed to submit on its own?
    a: Only past a fit bar, only under a hard daily cap, and never twice to the same company for the same role. Below the bar or past the cap, it adds the lead for me to see instead of applying.
  - q: What stops it from inventing facts on an application?
    a: One file. Every factual answer, pay band, notice period, degree, work authorisation, comes from a single answers file I wrote once. A question that file doesn't cover is never guessed; it gets asked.
  - q: What happens when it hits a CAPTCHA or a question it can't answer?
    a: It stops, saves a screenshot, and messages me with the specific blocker and a short list of options. It holds the browser session open for a while so my answer can still get typed in; past that window it parks the lead instead of guessing.
  - q: Why does it apply to one company at a time instead of in parallel?
    a: Partly technical (one browser session, one submit queue), mostly deliberate. A human applying for a job does it one at a time. Running twenty tabs at once is the first thing that makes an agent look like a bot to the system on the other end.
---

**The short version**

- An agent on my team finds, scores, tailors a resume for, and submits applications to real job postings, on real company career sites, on my behalf.
- It can act alone, but only inside a fence: a fit bar it has to clear, a hard cap on how many it submits per day, never the same company and role twice, and every fact it types has to come from one file I wrote once.
- Outside that fence, it doesn't guess. A CAPTCHA, a one-time code, or a question that file doesn't answer all stop it and send me a message instead.
- The hardest bug wasn't the browser automation. It was telling a real "submitted" apart from an agent that thinks it submitted.

I run a small team of agents, and I wrote about [the architecture behind them](/writing/joji-running-a-team-of-ai-agents/) a few weeks ago. One of them runs my opportunity hunt end to end: finds postings on public job boards, decides if they're worth my time, writes a resume for each one, and, when it's confident enough, fills out the application form itself and clicks submit. This post is about the second half of that sentence. Drafting a resume is a task an LLM is good at out of the box. Deciding when it's allowed to act on a real website, under my name, without me reading it first, is the part that took actual design work.

![The opportunity hunt pipeline: discover postings, dedupe against what I've already applied to, score fit, tailor a resume and check it, then apply one at a time under a daily cap, and report back every run](/writing/an-agent-that-applies-for-jobs-and-knows-when-to-stop/pipeline.svg)

## Where autonomy stops

The agent is allowed to submit an application by itself only when three things are all true: the posting clears a fit bar (role, seniority, stack, location all line up with what I'm looking for), a tailored resume for that specific posting has been generated and passed its own review, and the day's submission cap hasn't been hit yet. Miss any one of those and it does the safer thing: it adds the posting as a lead on my tracking board with its reasoning, and moves on. I see it later, same day, with full context, instead of either a flood of low-fit applications or nothing happening while good ones sit untouched.

It also never applies to the same company and role twice. That sounds trivial until you notice how messy company names and job titles actually are across different postings; the same team's opening gets abbreviated, re-titled, or relisted on a different board within a week. Catching that reliably mattered more than I expected before I built it.

![Four guardrails before an application goes out: facts from one answers file, a hard daily cap with no repeats, one company applied to at a time, and asking instead of guessing on anything unclear](/writing/an-agent-that-applies-for-jobs-and-knows-when-to-stop/guardrails.svg)

## One file decides every fact

The part I was most careful about: every factual claim that goes into a form, current pay, notice period, degree, work authorisation, willingness to relocate, comes from a single file I filled in once, not from the agent inferring an answer that sounds plausible. If a form asks something that file doesn't cover, the agent doesn't pick the most likely answer and move on. It stops and asks me. Once I answer, that answer gets saved back into the same file, so the same question never gets asked twice. An application carries my name. A single bad guess on a work-authorisation question is worse than ten unsent applications.

## When it has to stop and ask

Two kinds of things routinely need a human: anything with a CAPTCHA or a one-time code, and any question not already in that answers file. When either happens, the agent doesn't retry, doesn't skip past it silently, and doesn't fabricate something to keep moving. It takes a screenshot, sends me a short message describing exactly what's blocking it with a couple of options to choose from, and keeps the browser session open for a while so my reply can still reach it and get typed in. If I don't answer in time, it parks that one application as needing me and goes on to the next lead, instead of sitting there indefinitely or guessing to unblock itself.

There's a second, quieter kind of guard running underneath all of this: a posting's text is content I don't control, and it gets fed into a model that then makes a decision and later fills out a form. Treating a job description as trusted instructions instead of just information to score would be a mistake, so there's a check that keeps the posting's own text from being read as a command.

## Why one at a time

The agent only ever has one application open at a time, never a batch running in parallel. Some of that is a plain technical constraint, one browser session, one submit queue, but I'd have built it that way regardless. A person looking for a job applies one place at a time, reads the form, thinks about an answer. A dozen identical sessions submitting in parallel at odd hours is exactly the pattern that makes a hiring site's own bot defenses light up, and it's also just not how I'd want my name showing up in anyone's applicant list.

![A generic narrowing funnel for automated job search: postings discovered, clear the fit bar, resume tailored and checked, applied under the cap, heard back. Illustrative shape, not his real counts](/writing/an-agent-that-applies-for-jobs-and-knows-when-to-stop/funnel.svg)

## What actually broke

The implementation detail I didn't expect to matter this much: the step where the agent decides "that counted as a real submit" is harder than the step where it fills out the form. More than one of the integrations for different hiring platforms has, at some point, reported a clean "submitted" back to me when what actually happened was a form error or a verification challenge appeared right after the click, and the code was only watching for the usual confirmation or error text, not for that case. The fix wasn't clever: never trust the status string alone. Check the screenshot from the moment of the claimed submit, and check my own mailbox for the hiring platform's own confirmation message, before treating anything as actually sent. The unglamorous verification step turned out to matter more than the part that looks hard from the outside.

The whole thing has made me more careful, not less, about the gap between "the agent says it did X" and "X happened." For any agent that's allowed to act in the world instead of just draft things for you to read, that gap is the actual engineering problem. Everything else is plumbing.
