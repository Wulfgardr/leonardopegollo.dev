---
title: "Towards MediFlow 0.8.6: making room for clinical work"
description: "Records, documents, local models and the Mac: what changes in the version in preparation and what we have tried so far."
chiosa: "Finding the information we need without going through too many panels."
pubDate: 2026-09-07
tags: ["mediflow", "development"]
draft: false
lang: en
translation: "2026-09-07-mediflow-086"
---

With 0.8.6 we want to find the information we need without going through too
many panels. The record opens in one click. The diary, documents and summary
each serve a different purpose. Navigation can sit at the top or in the sidebar.

We’re still working on the release. Here’s what we’ve tried locally.

![List of patients in the MediFlow 0.8.6 Web preview](/images/mediflow-086/worklist.png)

*Web app screen, with invented patients. The interface is still under review.*

## From the record to the document

The record separates personal details, diagnoses and administration. In documents,
uploading, consulting and summarising follow the same path: the original report
remains reachable even when you are reading a summary.

We used a local Ollama model to summarise a made-up PDF. The summary links back
to the document so you can find the original passage and check it. A successful test on that document does not
guarantee the quality of answers on every record.

## Choosing what to activate

Settings distinguish intelligent functions from reference catalogues. You can choose a
model for each function. You can also use the record without AI. AIFA updates
from the official source or from a local file. Exemptions go through a preview, with
a backup before replacement. If you configure the local WHO service, you can look up and verify codes.
The curated catalogues already in the apps are a separate resource.

The external OpenAI adapter is disabled by default. A successful login and the
availability of a model do not, on their own, demonstrate that a clinical function
is being executed: the generation path remains under verification and is not presented as operational in the product.

## Mini: a test towards 1.0

Mini is still planned for 1.0, along with Windows, Linux, iOS and iPadOS.
20 September update: version 0.8.6 consolidates the local/Headless runtime and localhost UI on the Mac. Native apps will come later.
The Mini prototype can start from the terminal together with the Supervisor. Access
and authorisation happen on the web. From there Mini can see the operations
allowed by MediFlow services, without opening the database directly.

The local Mac test used the real CLI and Web server from revision
`493a6123a807`. It searched for the LOINC code for haemoglobin, read open activities
and prepared a follow-up proposal. The invented patient had no open activities, so
the list and proposal were empty. The two planned read operations completed. Mini didn’t save any clinical changes. At logout, the session processes closed.

The test covers the transport and its limits. Clinical quality on cases with data
and operation on the other platforms still need checking.

## Before publication

The Daybreak review led to corrections in PIN-change handling and in the limits of
JSON requests. In Apple apps, drafts and session changes require their own checks, so native and web tests are separate. Source review is not product
certification.

Final checks of the integrated interface and of the localhost and Headless
path remain. Source, local builds and signed applications are delivered separately. I’m making no promise of full parity across them.

The [product screens and presentation](https://getmediflow.dev/en#versione-086) are on
Get MediFlow. The diagram on the home page shows access to the authoritative node:
Web, associated apps, Mini and MCP follow distinct paths, with explicit
authorisations.
