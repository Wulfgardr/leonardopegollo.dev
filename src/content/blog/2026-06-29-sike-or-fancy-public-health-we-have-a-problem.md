---
title: "Sike-o-fancy, or why AI agrees with us in public health"
description: "A dubious indicator can look very convincing on a slide. A few quite possibly misguided thoughts on how easy it’s become to make that slide."
chiosa: "What if the missing data were what we should have been studying?"
pubDate: 2026-06-29
tags: ["public health", "ai", "methodology"]
draft: false
lang: en
translation: "2026-06-29-sike-o-fancy-sanita-pubblica-we-have-a-problem"
---

> **Methodological note.** I’ve read a few recent discussions on different platforms and dug out some references I already knew. These are shower thoughts, with a few more sources than you’d normally take into the shower. A systematic review would take rather more work.

For the last few days people on my timeline have been cheerfully tearing each other apart over open and closed models, open weights and proprietary frontier models, local AI and cloud APIs. There’s the usual excitement about Z.ai, DeepSeek and xAI, the Amodei school of scare stories, the Musk school of bravado and the self-appointed defence counsel for whichever multinational happens to be in the news.

What I like is how much of a fairly technical argument you can follow from the sidelines. Someone patiently explains the details in the replies, someone else puts together a thread on the backstory, and there’s Grok on X and summaries from other models. ELI5 ("explain like I'm five") is practically a built-in feature of the technical internet.

If you work on inference, hardware, benchmarks or agents, you have every reason to get involved. The model you want may not fit in memory, may lose context or may only work well with a particular quantisation and harness. Given hardware prices and the way services keep splitting into tiers, wanting to run something locally seems reasonable enough.

I suspect the answer will be less religious than the debate. In [MediFlow](https://getmediflow.dev/en), for instance, we chose local models to transcribe consultations, organise clinical material and offer some rule-of-thumb suggestions. We can do all that locally and check the results ourselves. For other tasks I’d weigh up the work involved, the data and the risks.

Public health, like any self-respecting discipline and therefore as susceptible to fashion as the next, has imported the whole debate, fans and neo-Luddite hecklers included. We have the added difficulty of explaining what we do for a living.

An ostensibly austere discipline that owes something to a few London water pumps now finds that much of its technical repertoire is available to anyone who can simulate it and lay it out nicely on a page. In Italy we’re the specialty of services, prevention, vaccination, process management and organisation, with a sometimes curious relationship to clinical practice. I wonder whether all this new power will help us find our place or amplify a few of our insecurities.

At events where we talk, waffle and perform public health, the most interesting contributions often come from people working in cancer prevention, infectious disease, noncommunicable disease or mental health. I tend to learn less from people who fly over the lot speaking fluent health policy.

Take a badly designed indicator. In half an hour I can have a table, a tidy bibliography and a slide that gives a beautifully clear account of how a service is doing. I can even have a protocol written after I’ve seen the results. The model needn’t make up a single reference for that to worry me.

Perhaps the missing data were what we should have been studying. Perhaps we chose the outcome after the fact, studied the wrong population or got a bit carried away about causality. People can shift their attention and resources on the strength of that picture of a service, or make decisions on the basis of a poorly tested risk model.

When a panel tells me "AI will transform healthcare" I’d quite like to be bored a little more. Tell me which part of the job will change, what margin of error we’ll accept and who’s responsible. Was the protocol registered? Has anyone validated the model elsewhere? How does it cope with the time people actually have and the regional systems they have to use?

Back in 2020 a BMJ review of studies comparing deep learning with clinicians found few randomised trials, many studies that weren’t prospective, little testing in practice and limited access to data and code. Many studies were at high risk of bias and the conclusions often went beyond what the design could support. Naturally, the review tells us little about how LLMs perform in 2026.

For anyone interested, CONSORT-AI covers trials and SPIRIT-AI their protocols. DECIDE-AI deals with early clinical evaluation of decision support systems. For prediction models there’s TRIPOD+AI for reporting and PROBAST+AI for risk of bias. WHO has also spent years addressing transparency, safety, accountability, equity and sustainability.

Then there’s the *sycophancy* in the title. OpenAI had to correct a GPT-4o update that made the model too agreeable. Anthropic has studied how models go along with users’ opinions even at the expense of the truth.

This one’s a bit close to home. How often, when we’re writing, are we genuinely looking for someone to prove us wrong? Sometimes all we need is a slightly more elegant way of saying what we’d already decided to say. The model can almost always find one.

I use AI and intend to keep using it. I’m quite happy to have it check a draft against a guideline, draw up a protocol checklist, spell out assumptions, look for inconsistencies, write reproducible code or prepare a first summary for review. Provided we can trace the sources and know who checks the result and who answers for it.

I know people and institutions in Italy who take methods, statistics and service organisation very seriously. We also produce a fair number of conferences, committees, abstracts and infographics around questions we’ve yet to pin down. AI fits beautifully into that ritual. That’s where I’d keep it on a short lead.

For people building tools, privacy, cost, sovereignty, verifiability and lock-in will remain good reasons to argue about open and closed models. Before I choose one, I’d like to know how we came up with that indicator.

## Where the technical and scientific ideas came from

- Nagendran et al., "Artificial intelligence versus clinicians: systematic review of design, reporting standards, and claims of deep learning studies", BMJ 2020: https://www.bmj.com/content/368/bmj.m689
- CONSORT-AI, EQUATOR Network: https://www.equator-network.org/reporting-guidelines/consort-artificial-intelligence/
- SPIRIT-AI, EQUATOR Network: https://www.equator-network.org/reporting-guidelines/spirit-artificial-intelligence/
- DECIDE-AI, Nature Medicine 2022: https://www.nature.com/articles/s41591-022-01772-9
- TRIPOD+AI / PROBAST+AI: https://www.tripod-statement.org/tripodai
- WHO, "Ethics and governance of artificial intelligence for health", 2021: https://www.who.int/publications/i/item/9789240029200
- WHO, "Ethics and governance of artificial intelligence for health: guidance on large multi-modal models", WHO page updated in 2025: https://www.who.int/publications/i/item/9789240084759
- OpenAI, "Sycophancy in GPT-4o: what happened and what we're doing about it": https://openai.com/index/sycophancy-in-gpt-4o/
- Anthropic, "Towards Understanding Sycophancy in Language Models": https://www.anthropic.com/research/towards-understanding-sycophancy-in-language-models
