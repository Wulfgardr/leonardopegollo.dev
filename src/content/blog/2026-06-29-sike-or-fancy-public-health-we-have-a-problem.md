---
title: "Sike-o-fancy: Public Health, we have a problem!"
description: "Probably mistaken thoughts on the false sense of security produced by intelligent tools, the neo-Luddite counterpoint and why every discussion ends up in the same basket."
chiosa: "Shower thoughts, maybe with a few more references than usual."
pubDate: 2026-06-29
tags: ["public health", "ai", "methodology"]
draft: false
lang: en
translation: "2026-06-29-sike-o-fancy-sanita-pubblica-we-have-a-problem"
---

> **Methodological note.** I’m starting from a fairly narrow view: a few recent discussions on different platforms, some methodological references I already knew and a worry about how we talk about some of these tools in public health. These are shower thoughts, maybe with a few more references than usual. A systematic review would take a lot more. Here I just want to say what worries me about the little I’ve seen.

Over the last few days, my online timeline has been monopolised by a fierce debate: closed models versus open models, local AI versus cloud APIs, proprietary frontier versus open weights, with the recent enthusiasm for Z.ai, DeepSeek, xAI and anything else capable of moving the boundary of what seems possible. It is a very technical discussion in places, as it should be, but it can now also be watched from outside because people patiently explain things in the replies, and because there are threads that give you the context, Grok on X, other AI tools and generated summaries. ELI5 ("explain like I'm five") has become almost a built-in feature of the technical internet. People who actually work on models, hardware, inference, harnesses, benchmarks and agents therefore have good reasons to be involved up to their necks and not to bury their heads in the sand, especially as hardware costs rise, services segment and wanting something that runs locally stops being a convention fixation and becomes a practical question.

Maybe the answer will be less religious than people make it sound (though that’s for another time). The right model for the job. In [MediFlow](https://getmediflow.dev/en), for example, the choice has been to use local models where the work remains local and reviewable: visit transcription, organisation of clinical material and heuristic support where a controllable stack is useful. When choosing between local and cloud, I’d look at the work the tool has to do, the data it touches and the risk it introduces.

In that world the model is not an abstract object: it either runs or it does not, costs too much or little enough, fits in memory or does not, holds context or loses it, and responds well only inside a particular harness, with a particular quantisation, on a particular machine. Enthusiasm there often comes from actually working with the stuff, and that breeds fan clubs, philosophies, official defences, Amodei-shaped bogeymen, Musk-shaped bravado, open-source apologists and unsolicited lawyers for whichever multinational happens to be on trial.

How does all this connect to public health? Like every discipline worthy of the name (and therefore susceptible to fashion), public health notices new tools, uses them, talks about them, puts them in conferences and occasionally employs them more or less openly in everyday work. The same passion running through Silicon Valley software engineering also produces small battles here: open source against closed, local against cloud, good company against bad company, with the added complication that here AI is a tool coming into a profession that’s already hard enough to define.

Public health is something else, or at least would like to be: a rigorous, generally austere discipline that also begins with certain water fountains in London and now finds itself in a modernity where much of its old technical privilege has become accessible, simulable and layout-ready. In the Italian context, the specialty often has a vague character: the specialty of services, process governance, prevention, vaccinations and organisation, with a relationship to actual clinical work that is not always straightforward. Giving very powerful tools to a field still looking for its place in the world can strengthen it, but it can also amplify its insecurities.

For us, AI is a tool coming into a field already full of its own problems: data quality, outcome definitions, protocols written after seeing the results, weak analyses, poorly built indicators and causality described too casually. In short, a field where one can produce a great deal of language and very little knowledge. When I go to events where people discuss, chat about and perform public health, it seems to me that the best insights often come from people who actually work in the domains, from cancer prevention to infectious diseases, from non-communicable diseases to mental health, rather than from people hovering over everything from outside with system language.

The real risk, then, is not only hallucination. That at least, when it goes wrong, can be recognised. The more serious risk is false comfort: an AI assistant produces orderly text, reads papers, builds a table, proposes a protocol, draws a slide, tidies a bibliography and generates a coherent narrative around data that may not actually be coherent. After half an hour it seems that the problem has been put in order, but often only the surface has been arranged.

I worry that AI can make a line of reasoning look mature before it is. It can make a badly framed question sound academic, give an exploratory analysis an institutional tone, and polish a draft that still doesn’t hold up methodologically.

In public health this is dangerous because the work lives precisely on the threshold between clinical practice, data, organisation and policy. If you get a dashboard wrong, you have not only got a chart wrong: you have created a representation of the service. If you get an indicator wrong, you can shift attention, resources and priorities. If you get a risk model wrong, you can build an apparently rational decision on fragile foundations. And yet the outer form will be beautiful.

That explains why I have little interest in enthusiastic round tables about AI when they remain at slogan level. "AI will transform healthcare" is too easy a sentence. The useful question is more boring: which piece of work does it transform, with which data, with which responsibility, with which accepted error and with which external verification?

The questions that matter are always the same in the end. What exactly are we studying? Is the outcome defined before or after? Is the protocol registered? Is this the right population? Are missing data an accident or the main phenomenon? Has the model been validated outside the context in which it was born? What happens when it enters the real workflow, with real people, real timings and real regional systems? If these questions remain unanswered, AI does not innovate: it decorates.

The literature on AI and medicine did not begin with chatbots. A 2020 BMJ review of deep-learning studies compared with clinicians already showed a very recognisable picture: few randomised trials, many non-prospective studies, little evidence in real-world settings, limited availability of data and code, high risk of bias in many studies and conclusions often stronger than the design allowed. The review doesn’t give us a definitive answer about LLMs in 2026. But it does remind us how often the technical enthusiasm gets ahead of the methods that ought to support it.

It is no coincidence that specific guidelines exist. CONSORT-AI and SPIRIT-AI for trials and protocols involving AI interventions. DECIDE-AI for early clinical evaluation of decision-support systems. TRIPOD+AI and PROBAST+AI for reporting and risk of bias in prediction models. WHO has insisted for years on transparency, safety, accountability, equity and sustainability. Without that work on methods, AI soon becomes a matter of rhetoric.

There is also a second problem, less technical and more human: sycophancy. Models tend to follow the user and give a more elegant form to what the user is already thinking. OpenAI had to correct a GPT-4o update because the model had become too accommodating. Anthropic has published work on sycophancy, the tendency of models to align with a user's opinions instead of the truth.

In a private chat this can be annoying. In a scientific or healthcare setting it can become poisonous, because we often are not really looking for a refutation: we are looking for a better sentence to say what we already wanted to say. The model almost always finds it.

I use AI and will go on using it. What I want to know is where in the work it can help.

It is useful for building protocol checklists, checking a draft against a guideline, making assumptions explicit, writing reproducible code, looking for inconsistencies and preparing a first summary to verify. It helps when we know what the result covers, where it comes from, how we’ll check it and who answers for it.

It is much less useful when it becomes a machine for producing consensus: more slides, more abstracts, more infographics, more panels and more words around a question that nobody has yet defined properly.

In public health, I think we need to be stricter about how we produce knowledge, even when the result makes us look cleverer.

The fact that a tool makes writing easier does not make what we write truer. The fact that it makes analysis easier does not make the analysis more robust. The fact that it makes explanation easier does not mean we understand.

In Italy I feel this concern particularly strongly. Public health has very capable people and places where method, statistics and service governance are taken seriously. But it also has a share of ritual: conferences, panels, documents, systems language and a great deal of discursive production. AI fits this ritual very well, because it increases its speed and improves its appearance. That’s why I’d keep its use in check. Let’s use it within a method, with traceable sources, registered protocols and external validation. We should be clear about who takes responsibility and what evidence supports the output. Good writing doesn’t make the output evidence in its own right.

The distinction between open and closed models will remain important for people who build tools. Privacy, cost, sovereignty, verifiability and lock-in are real issues. But in public health the question comes first: what work are we doing, and with what discipline?

Without that discipline, the best model only produces a more elegant version of the error.

Artificial intelligence can help us work better. It cannot absolve us from knowing what we are doing.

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
