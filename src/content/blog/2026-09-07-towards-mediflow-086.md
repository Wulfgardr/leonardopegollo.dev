---
title: "Testing MediFlow 0.8.6 on the Mac"
description: "We asked a local model to summarise a report and Mini to suggest follow-up care. In the second test, the suggestion came back empty because the patient had no outstanding tasks."
chiosa: "I’d like to go straight from a summary to the line I need in the original report."
pubDate: 2026-09-07
tags: ["mediflow", "development"]
draft: false
lang: en
translation: "2026-09-07-mediflow-086"
---

If something in a summary doesn’t sound right, I want the original report to hand. That’s one of the things we’ve been testing locally as we work on 0.8.6.

One click on the patient list opens the record. Clinical notes, documents and the summary each have their own space. You can put the navigation at the top or in the sidebar.

![List of patients in the MediFlow 0.8.6 Web preview](/images/mediflow-086/worklist.png)

*The patients are fictional. We’re still revising the Web interface.*

## From the record to the document

We’ve separated personal details, diagnoses and administration. I can ask for a summary in the same place I upload and read a report.

We gave a local Ollama model a fictional PDF to summarise. The summary linked back to the document so we could check the original passage. This tells us very little about the quality of the answers we’d get on other records.

## Choosing what to activate

I can work without AI or choose a model for each feature. The external OpenAI adapter is off by default. Even if I can sign in and see an available model, we still need to verify that it can generate a response from within a clinical feature.

Reference data have their own settings. You can update AIFA from the official source or a local file. You get a preview of exemption data and a backup before anything is replaced. If you configure the local WHO service you can look up and check codes. The curated catalogues included in the apps remain separate.

## Mini: a test towards 1.0

Mini is still on the list for 1.0, alongside Windows, Linux, iOS and iPadOS.

*20 September update.* In 0.8.6 we’re consolidating the local/Headless runtime and the localhost interface on the Mac. Native apps will follow.

You can start the Mini prototype alongside the Supervisor from the terminal. Once you sign in and grant access on the Web, Mini can see the operations MediFlow services allow without opening the database directly.

On the Mac we used the CLI and Web server from revision `493a6123a807`. Mini looked up the LOINC code for haemoglobin, read the list of outstanding tasks and prepared a follow-up proposal. Our fictional patient had no outstanding tasks, so both the list and the proposal were empty.

Both planned reads completed. Mini saved no clinical changes and the session processes shut down on logout. We’ve checked how far requests get. We still need to test the other platforms and assess the clinical quality of suggestions when there’s actually something to follow up.

## Before publication

After the Daybreak review we corrected the handling of PIN changes and the limits on JSON requests. Drafts and session changes in the Apple apps need separate tests from the Web version. A code review doesn’t certify the product.

We still have to finish testing the integrated interface, localhost and Headless mode. We distribute source code, local builds and signed apps separately. I can’t guarantee they all have the same features.

Get MediFlow has [screenshots and an overview](https://getmediflow.dev/en#versione-086). The diagram on the home page shows how the Web interface, paired apps, Mini and MCP reach the authoritative node, each with its own access route and explicit permissions.
