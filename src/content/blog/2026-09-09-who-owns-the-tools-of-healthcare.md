---
title: "Who owns the software our health service runs on?"
description: "Working on MediFlow has made me wonder how much say we have in the tools Italy’s national health service uses, and who would look after the code if we made it public."
chiosa: "Who decides how we prescribe?"
pubDate: 2026-09-09
tags: ["public health", "mediflow", "open source"]
draft: false
lang: en
translation: "2026-09-09-di-chi-sono-gli-strumenti-della-sanita"
---

I’ve been writing prescriptions the same way for so long that I find it hard to tell which steps are part of prescribing and which ones are there because of the software. Much the same goes for keeping medical records or looking up a report.

That’s one reason I enjoy developing MediFlow. If I learnt anything on my management course, it was to poke my nose into operations. Trying to rebuild a tool I use every day turns out to be quite an education.

As I try to finish 0.8.6, for instance, I keep coming back to what it would mean to put a system that handles someone’s medical records into service. Who controls the data? Who answers for what happens to them? To my mind, part of what it means for healthcare software to scale is being able to keep answering those questions as more people use it.

## An amateur project, a public question

I started MediFlow as a hobby. I’d like it to give us something to discuss when we talk about building a public, open-source healthcare platform that developers and the people who use it at work could both assess.

Organisations have long debated switching from Microsoft to OpenOffice or LibreOffice to reduce costs, depend less on a single supplier and have more say over file formats. Anyone who’s dealt with a minor compatibility issue every day knows how much trouble it can cause. In healthcare, assuming the file opens, I’d quite like to be sure the information means the same thing to the person reading it as it did to the person who wrote it.

If the code is public I can ask someone outside the project to look at how it handles that information. Someone still has to do the reading, check the changes and maintain the software. It might also be easier to act on a suggestion from someone who uses it.

There’s something about this democratic, even grassroots, approach to development that I recognise in the spirit of Italy’s national health service. Provided we know who decides which changes to accept and who takes responsibility for deploying the software and keeping it running.

## Resilience shows up in everyday work

If the connection drops, I’d like to be able to finish a report, export a patient’s data and look up codes already on my computer. Features that rely on an external service are another matter.

Think of a street outreach team, a Red Cross operation or a visit out in the community. You don’t have to be working in a low-resource setting for this to matter. Whether MediFlow would be suitable in any of those situations is still an open question.

I also wonder how much time we spend in specialist public health training studying what it takes to deliver a service day to day. It seems difficult to me to understand how healthcare is organised if we spend all our time talking in generalities.

Public ownership can extend beyond premises, staffing and services to the technology they depend on. I’d like to see us consider public infrastructure at regional or even national level. Being able to inspect the code could be one condition for making it everyone’s. It tells us little about ownership on its own.

## When feedback meets a limit

I’m a doctor first and a technology enthusiast second. Plenty of people are better qualified than I am to develop software. But over the years I’ve been asked for my views as a user of regional platforms, software and services under development. I’ve often found it hard to accept how little difference our suggestions made.

I didn’t expect my opinion to carry any particular weight. The need was real, though, for me and for plenty of colleagues. Some requests seemed to run up against enormous technical obstacles. From where I sat it was hard to tell how much was down to the technology and how much to contracts, resources or priorities.

With AI coding tools and a willingness to study something outside your field, you can now try out ideas that used to call for a combination of time, money and expertise that was hard to come by. I still have to understand what I’ve built, where it might fail and how to check it.

Some of the things I most enjoy working on are probably invisible to patients. I’m thinking of how the systems that collect data talk to one another and how much of that work goes into making one piece of information appear in the right place in a record.

## Closing the distance

The clamour around new technology tends to reach healthcare and the public sector a little muffled. That gives us time to digest new developments, sometimes at the expense of missing out on some of the benefits. One thing that interests me about AI is the possibility of giving clinical and administrative staff, and of course patients, more of a say.

The [European Health Data Space](https://health.ec.europa.eu/ehealth-digital-health-and-care/european-health-data-space-regulation-ehds_en) already gives us a European framework for control over health data and how we share them. It will take effect in stages. It doesn’t call for all healthcare software to be open source, and nothing I’ve described establishes that MediFlow complies with it.

What I like is the prospect of a slightly smaller gap between what an institution on that scale envisages and what one person can do. I can show someone how I think a medical record might work and they can use it to show me exactly why it wouldn’t.

It’s perfectly possible I find MediFlow so interesting because I’m the one building it. Even if it turns out rather badly, I’d like it at least to have helped us discuss how far public ownership of healthcare should extend to the tools we work with.
