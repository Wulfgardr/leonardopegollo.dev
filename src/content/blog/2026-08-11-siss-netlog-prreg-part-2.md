---
title: "SISS, part 2. How PRREG registers a prescription"
description: "I followed a session in Lombardy’s new prescribing system through Chrome’s NetLog, from typing a request to printing it. Where does the time go, and what can we tell when the page stalls?"
chiosa: "Did the prescription go through?"
pubDate: 2026-08-11
tags: ["mediflow", "healthcare", "architecture", "siss"]
draft: false
lang: en
translation: "2026-08-11-prreg-netlog-siss-parte-2"
---

> **Methodological note.** For this follow-up to my [account of prescribing in SISS](/en/blog/2026-05-21-siss-integration-mediflow-architecture-tradeoffs/) I read a Chrome NetLog from a live session on **Prescrittivo Regionale (PRREG) Produzione**. I saw only a redacted copy showing host, path, method, status, sequence and timings. I’ve included no cookies, tokens, headers, query strings, payloads, regional identifiers, patient data or clinical content. The endpoint names record what I saw and carry no status as a public specification or integration contract.

If the portal stalls just after I submit a prescription, I want to know whether the region has registered it. That was hard to follow in browser traffic from the old SISS prescribing module. The SPA (Single Page Application) kept calling the same broker, `POST /prescrizione/jsonBroker`.

In PRREG the REST endpoint names let me pick out service searches, static data, checks and partitioning. I can even tell preparation for registration from the response. Printing, cancellation, history and errors have recognisable names too.

I’d quite like to do all this from MediFlow. Getting from "I can observe semantic endpoints in the browser" to "I can integrate them into MediFlow" still involves authorisation, contracts, security and responsibility. I saw an authenticated regional web app and found no public API for practice software.

## The new shape of the problem

To tell whether the old module was looking up a patient, searching for a service, registering the prescription or fetching a PDF, you needed the request body. The address was almost always `jsonBroker`.

In the new module I go through the SISS menu and regional sign-in to `/prescrittivoRegionale`. I can then see separate requests for configuration, role, organisation, credentials, static data, search and prescribing.

Here’s the sequence I saw.

```text
SISS menu
-> CRS / SSO / remote-sign authentication
-> SAML towards operatorisiss
-> PRREG root
-> HCP4I OAuth and PILe bootstrap
-> prescribing configuration
-> service search and classification
-> prescribing checks
-> partitioning
-> registration preparation
-> send to regional services
-> registration response
-> error checks
-> print preparation
-> possible cancellation or deletion
```

In the old module, it looked as though the browser was just "sending a request to the broker", calling a generic remote function. Now you can recognise the prescribing operations in the backend: searching for prescribable items, mapping them into a prescription, checking their validity, splitting them when necessary, registering them, printing them and cancelling them.

## Authentication: the browser session still governs

To understand how the browser reached PRREG I had to go back to the requests it made before the module opened.

They appear in this order in the log.

- regional SISS menu;
- CRS Lombardia domains for SSO and strong authentication;
- remote-signing and role-selection steps;
- SAML redirect towards `operatorisiss`;
- application root `/prescrittivoRegionale`;
- internal bootstrap with HCP4I OAuth and PILe.

The doctor signs into PRREG as a regional operator with a role, an organisation and authorisation attributes. The web app receives the context that determines what that person can do at that moment.

REST endpoints alone don’t make a channel available to third-party applications. The endpoints live inside an already authenticated session, built by the browser and regional middleware. Calling them outside that context would mean rebuilding session, credential, role, consent, audit and responsibility for the act. That is exactly the boundary that made handoff sensible in the first post.

## Bootstrap: PRREG loads as a domain application

As soon as the browser reaches the application root it starts loading configuration data.

These were among the first requests I found.

```text
/prescrittivoRegionale/hcp4i-oauth/rest/configService/getConfigs
/prescrittivoRegionale/hcp4i-oauth/rest/applicationService/appModulesConfig
/prescrittivoRegionale/hcp4i-oauth/rest/feature/getConfigurationsOnLogin
/prescrittivoRegionale/hcp4i-oauth/rest/operatorService/getUserData
/prescrittivoRegionale/hcp4i-oauth/rest/structures/getStructureDetails
/prescrittivoRegionale/prescription/rest/static-prescription-data/configuration
/prescrittivoRegionale/prescription/rest/static-prescription-data/static-data
/prescrittivoRegionale/prescription/rest/prescribable-services/getConfigurationEnte
```

Judging by the names, PRREG needs the following information before I can start filling in a prescription.

- who the operator is;
- which role they are entering with;
- which structure or organisation is active;
- which application modules are enabled;
- which features should be turned on at login;
- which static prescribing data the client needs.

The old broker hid much of this work. For the UX (User Experience) it helps explain why I can still be waiting for the page to become usable after the HTML has loaded.

## From free text to classification

The old portal made me choose between medicines and specialist care before I could search the relevant catalogue. In PRREG I can type what I want to prescribe and see what the system suggests.

I found these calls in the NetLog alongside the free-text search.

```text
/prescrittivoRegionale/prescription/rest/prescribable-services/search
/prescrittivoRegionale/prescription/rest/prescription-specialties-and-drugs/map-for-prescription
/prescrittivoRegionale/prescription/rest/lea/get-by-regional-service-codes
/prescrittivoRegionale/prescription/rest/diagnostic-question/search
/prescrittivoRegionale/prescription/rest/exemption/search-prest-by-esez
```

`prescribable-services/search` suggests a broad search over prescribable objects. It is not enough to find a string: the system has to understand whether the result is a medicine, specialist service, item with LEA (Livelli Essenziali di Assistenza, Essential Levels of Care) constraints, exemption-related entry or component of a more complex prescription.

`map-for-prescription` is even more explicit: something is mapped "for the prescription". This is the point at which the search result stops being only a catalogue item and becomes an item that can be filled into the act.

If I type "Cardiology visit", what exactly have I ordered? It could be a first appointment or a follow-up, with or without an ECG. There’s the priority to specify, possibly a mandatory clinical question and any rules on exemptions or eligibility. This is where I’d like to know how PRREG turns my words into a coded item.

A MediFlow draft can remind me of the clinical context and offer a checklist so I don’t leave anything obvious out. To say "this prescription is compliant" it would need the catalogues and rules the region applies in the portal.

## The prescription as a pipeline

I went looking for the point at which the prescription gets registered. The log shows several successive operations.

<figure class="prreg-viz prreg-flow" data-prreg-flow aria-labelledby="prreg-flow-title">
  <div class="prreg-viz__head">
    <div>
      <h3 id="prreg-flow-title">What happens after the SISS menu?</h3>
      <p>Choose a step. Or watch the complete sequence.</p>
    </div>
  </div>
  <div class="prreg-flow__controls" aria-label="Sequence controls">
    <button type="button" data-prreg-prev aria-label="Previous step">←</button>
    <button type="button" data-prreg-play aria-pressed="false">Start</button>
    <button type="button" data-prreg-next aria-label="Next step">→</button>
    <span class="prreg-flow__status" data-prreg-status aria-live="polite">Step 1 of 10</span>
  </div>
  <ol class="prreg-flow__track" aria-label="Observed PRREG pipeline">
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="true"><span class="prreg-step__n">01 · ENTRY</span><strong>SISS menu</strong><small>Start from the regional channel</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">02 · IDENTITY</span><strong>Authentication</strong><small>Active role and structure</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">03 · CONTEXT</span><strong>App start</strong><small>Config and static data</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">04 · CATALOGUE</span><strong>Search</strong><small>Prescribable candidates</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">05 · DOMAIN</span><strong>Association</strong><small>Result inside the prescription</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">06 · RULES</span><strong>Checks</strong><small>Completeness and consistency</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">07 · COMPOSITION</span><strong>Partitioning</strong><small>Splitting or grouping</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">08 · ACT</span><strong>Registration</strong><small>Preparation and sending</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">09 · OUTCOME</span><strong>Check</strong><small>Response and errors</small></button></li>
    <li><button class="prreg-step" type="button" data-prreg-step aria-pressed="false"><span class="prreg-step__n">10 · EXIT</span><strong>Print</strong><small>Document or receipt</small></button></li>
  </ol>
  <div class="prreg-flow__detail" aria-live="polite">
    <div data-prreg-panel><strong>SISS menu</strong><p>The path starts in the regional menu. The log does not show an independent entry from the practice system.</p></div>
    <div data-prreg-panel><strong>Authentication and profile</strong><p>Authentication and profile selection prepare the session PRREG uses.</p></div>
    <div data-prreg-panel><strong>Web app start</strong><p>PRREG loads configuration, modules, role, structure and static data.</p></div>
    <div data-prreg-panel><strong>Search</strong><p>The text produces some results. The log does not explain how PRREG orders them.</p></div>
    <div data-prreg-panel><strong>Association</strong><p>PRREG turns the selected result into a prescription item. The call name does not document every rule.</p></div>
    <div data-prreg-panel><strong>Checks</strong><p>The web app checks the prescription before registration. The redacted log does not show every applied rule.</p></div>
    <div data-prreg-panel><strong>Partitioning</strong><p>PRREG can split or group items. The initial list does not always match the final prescriptions.</p></div>
    <div data-prreg-panel><strong>Registration</strong><p>Preparation and sending are separate steps. The draft becomes an act only when the outcome confirms it.</p></div>
    <div data-prreg-panel><strong>Outcome check</strong><p>The web app reads the response and looks for possible errors. A failure here can leave the outcome uncertain.</p></div>
    <div data-prreg-panel><strong>Print</strong><p>PRREG prepares printing after checking the outcome. Completion, registration and printing are three different states.</p></div>
  </div>
  <figcaption>The log shows these steps inside the authenticated web app. It does not demonstrate the existence of an integration contract.</figcaption>
</figure>

| Stage | Observed surface | What the data shows |
| --- | --- | --- |
| Static data | `static-prescription-data/*` | The client loads configuration and vocabularies needed for completion. |
| Search | `prescribable-services/search` | The entered text is turned into prescribable candidates. |
| Association | `map-for-prescription` | Results are adapted to the prescription structure. |
| Check | `prescriptions/check` | The system assesses completeness or consistency before the next step. |
| Partitioning | `prescriptions/partition` | Items are split or grouped according to regional rules. |
| Preparation | `prepare-register-request` | The client prepares the request that will go to the regional service. |
| Sending | `pile-api/services` | PRREG passes from the web-app layer to the underlying service. |
| Response | `register-prescriptions-by-client-response` | The client receives and normalises the registration outcome. |
| Outcome check | `check-prescription-error` | The web app checks whether registration produced application errors. |
| Print | `prepare-print-request` | The system prepares the printable document or receipt. |

In the old portal we’d already distinguished "create prescription" from "register prescriptions". In PRREG I can pick out search, selection, mapping, checks and partitioning before registration, followed by registration itself, the result and printing. I’d model that as a state machine in the practice software.

A field like this would lose most of that detail.

```text
prescription = done / not done
```

I’d want to distinguish at least the following states.

```text
local draft
search started in portal
item selected or mapped
prescription checked
prescription registered
print prepared
prescription cancelled
prescription deleted
outcome not reconciled
error to recover
```

With a handoff, someone will have to report or reconcile many of these states manually. Above all I want to avoid showing a prescription as issued just because someone filled it in.

## History, import and recovery

I found these calls to the prescription history service.

```text
/prescrittivoRegionale/prescription/rest/prescriptions-history/count
/prescrittivoRegionale/prescription/rest/prescriptions-history/search
/prescrittivoRegionale/prescription/rest/prescriptions-history/import
/prescrittivoRegionale/prescription/rest/prescriptions-history/get-prescriptions
```

Before and during prescribing I see requests that appear to count, search, import or retrieve existing prescriptions.

As a doctor I want to look up what I prescribed earlier, check what happened to it and correct or cancel it if necessary.

The longest wait in this session was for `prescriptions-history/search`. Requests took several seconds, sometimes more than eight. It’s only one log, but it illustrates how much waiting there can be before you even get to registration.

## Cancellation is not a detail

I also found several operations for removing a prescription.

```text
/prescrittivoRegionale/prescription/rest/prescriptions/prepare-nullify-request
/prescrittivoRegionale/prescription/rest/prescriptions/nullify-prescriptions-by-client-response
/prescrittivoRegionale/prescription/rest/prescriptions/delete
```

"Delete" in a web app does not necessarily mean regional cancellation. It may mean removing an item that has not yet been registered, deleting a draft or clearing a work list. "Nullify", on the other hand, suggests cancellation of the act or a request that touches the regional prescription state.

Without the payload I can’t tell exactly what each call does. In the record I’d still distinguish between the following actions.

- deletion of something that is not yet a regional act;
- cancellation or correction of something already registered.

The distinction has clinical, administrative and legal consequences.

## Where PRREG stops: the problem for prescribers

Faced with a red message, a timeout or a frozen page, I have to decide whether to wait, sign in again, correct the prescription or check whether it went through.

If sign-in failed I never got into the module. If registration hasn’t started I can go back and edit the details. If the error appeared during or after submission I need to check the regional record before trying again.

The analysed NetLog does not measure how often these problems occur and does not contain an authentication block. It does, however, show three application or network errors that can contribute to the same experience. Before isolating them, noise has to be removed: Chrome also records cache-layer errors, speculative requests, missing favicons and transaction restarts. Not everything called an "error" in the log is a PRREG failure.

<figure class="prreg-viz" aria-labelledby="prreg-errors-title">
  <div class="prreg-viz__head">
    <div>
      <h3 id="prreg-errors-title">Where the work can stop</h3>
      <p>The error code indicates the point in the flow. The operational consequence changes from case to case.</p>
    </div>
  </div>
  <ol class="prreg-errors">
    <li class="prreg-error">
      <div class="prreg-error__lead"><span class="prreg-error__n">01</span><h4>Question and service are not associated</h4></div>
      <div class="prreg-error__body">
        <p><strong>Error:</strong> 400 in the LEA rules area, on <code>lea/get-by-regional-service-codes</code>.</p>
        <p><strong>What it means:</strong> PRREG does not accept the association between the coded diagnostic question and the prescribed service.</p>
        <p><strong>How to correct it:</strong> when the coded field is used, the reason must be available for that service in the association table.</p>
      </div>
    </li>
    <li class="prreg-error">
      <div class="prreg-error__lead"><span class="prreg-error__n">02</span><h4>The connection breaks during sending</h4></div>
      <div class="prreg-error__body">
        <p><strong>Error:</strong> <code>ERR_CONNECTION_CLOSED</code> on <code>pile-api/services</code>.</p>
        <p><strong>What the log shows:</strong> the browser resumes and later calls succeed. In the sample, this is not a definitive stop.</p>
        <p><strong>What the prescriber sees:</strong> PRREG appears stuck, even though the browser is trying to recover the connection.</p>
      </div>
    </li>
    <li class="prreg-error">
      <div class="prreg-error__lead"><span class="prreg-error__n">03</span><h4>PRREG cannot retrieve the error detail</h4></div>
      <div class="prreg-error__body">
        <p><strong>Error:</strong> 500 on <code>prescription-error/last-non-storing-error</code>.</p>
        <p><strong>What it means:</strong> this is not proof that registration failed. The request used to read the last application error fails.</p>
        <p><strong>What to check:</strong> verify the state of regional services. If the outcome remains uncertain, check the prescription before repeating the act.</p>
      </div>
    </li>
  </ol>
  <figcaption>The 400 concerns the check between coded question and service. The redacted NetLog does not contain the codes used in the check.</figcaption>
</figure>

The log helps me narrow down where things went wrong. The message I see with a patient in front of me often leaves me wondering what to do next.

## Latency remains, but changes where it appears

In the old module, much of the slowness seemed concentrated in synchronous `jsonBroker` calls. PRREG distributes the work across distinct steps, but it does not remove the waiting.

Here are the timings from this session.

- `prescriptions-history/search` is the slowest call, with a median around seven seconds and a maximum above eight;
- `pile-api/services` moves in the order of one or more seconds;
- `register-prescriptions-by-client-response` is around two seconds;
- search and mapping are faster, but repeated several times;
- analytics and static resources produce noise, but do not explain most of the application latency.

In PRREG the wait is spread across search, history, submission, response, error checking and printing. At key points one operation still has to finish before the next can start.

## The real difference from the old prescribing module

Here’s how the two modules compare.

| Topic | Old prescribing module | Observed PRREG |
| --- | --- | --- |
| Frontend form | Legacy SPA with jQuery Mobile | More modern, modular regional web app |
| Visible backend surface | Almost one broker, `jsonBroker` | REST endpoints for functional subdomains |
| Search | Branch and catalogue chosen upstream | Free text and classification/mapping |
| Prescription state | Completion, summary, registration, PDF | Explicit pipeline: search, map, check, partition, register, print, nullify |
| Errors | Risk of expected JSON but received HTML | More readable application statuses, but error retrieval remains fragile |
| Practice system without regional channel | Handoff required | Handoff still required |

As a developer I keep coming back to the last row. I can follow the prescription more easily and it may take less effort to fill in. I still have to go through the portal.

<figure class="prreg-viz" aria-labelledby="prreg-boundary-title">
  <div class="prreg-viz__head">
    <div>
      <h3 id="prreg-boundary-title">What do we see, and where must we stop?</h3>
      <p>PRREG exposes more steps than the old module. The usage boundary does not change.</p>
    </div>
  </div>
  <div class="prreg-boundary__grid">
    <div class="prreg-boundary__card"><h4>Practice system without direct integration</h4><p>Prepares context and starts handoff. It does not rebuild credentials, session or regional requests.</p></div>
    <div class="prreg-boundary__arrow" aria-hidden="true">→</div>
    <div class="prreg-boundary__card observed"><h4>Authenticated PRREG web app</h4><p>Searches, associates, checks, partitions, registers and reads the outcome within the regional operational profile.</p></div>
    <div class="prreg-boundary__arrow" aria-hidden="true">→</div>
    <div class="prreg-boundary__card stop"><h4>Underlying services</h4><p>The traffic shows that they exist. It does not demonstrate stability, documentation, accreditation or terms of use for third parties.</p></div>
  </div>
  <figcaption>In the old module, semantics were concentrated in `jsonBroker`. In PRREG they are distributed across named surfaces. In both cases, this is observed behaviour of the official client.</figcaption>
</figure>

### Not all practice systems are in the same position

MediFlow sees PRREG from the authenticated web-app side. It has no direct channel to ARIA and therefore inherits the portal's blocks without being able to intervene in the session, registration or outcome recovery.

A practice system included in an official pathway may be in a different position. SISS documents both the use of web applications and [direct A2A integration](https://www.siss.regione.lombardia.it/wps/portal/site/siss/il-sistema-informativo-socio-sanitario/piattaforma-siss/integrazione-application-to-application/), in which different applications communicate through defined interfaces and regional security services. The [integration scenarios](https://siss.regione.lombardia.it/wps/portal/site/siss/servizi-per-il-territorio/scenari-di-integrazione) provide specifications and validation for third-party applications. The [SISS support page](https://www.siss.regione.lombardia.it/wps/portal/site/siss/DettaglioRedazionale/red-assistenza-servizi-siss/red-assistenza-servizi-siss/) also indicates an ARIA contact dedicated to software houses that want to learn about integration methods and activities.

This does not show that all commercial practice systems use the same channel, nor does it allow prices or contractual terms to be inferred. It does show that the difference is not only technical: it depends on a formal pathway, authorisations and responsibilities assigned to the software.

To move beyond handoff, MediFlow would therefore need to enter a regional pathway defining at least:

- the applicable scenario and technical documentation;
- onboarding and validation of the practice system;
- an integration channel and credentials issued for that purpose;
- a contract covering audit, operator role, signing, responsibility and data processing.

The NetLog shows which services the web app calls after sign-in. It tells me nothing about those terms of access for third parties.

## What changes for MediFlow

For now I’d keep the following division of labour in MediFlow.

```text
MediFlow prepares the context.
The regional portal performs the act.
MediFlow reconciles the outcome minimally and in a reviewable way.
```

If PRREG saves me a few clicks, improves classification and grouping or makes printing easier, I get those benefits even when I start in MediFlow.

I’d revisit three things in MediFlow.

First, where should the launcher take me? If prescribing has moved to `/prescrittivoRegionale`, opening `/prescrizione/` could still take me to the old module. During the transition I’d consider offering the SISS menu, the official PRREG root or both, leaving internal endpoints alone.

The second is local audit. It is no longer enough to say "prescription launched". It would be useful to distinguish at least:

```text
handoff started
PRREG opened
prescription registration declared
print/PDF viewed
cancellation declared
error declared
outcome not reconciled
```

These are local, uncertified notes to remind me where I got to. The portal remains authoritative for the regional audit.

Finally I’d review what we keep from a session. A NetLog tells me much more about a failure than a screenshot and can contain far more sensitive information. Before storing anything in practice software or a local assistant I’d filter and review the log. I’d keep only the relative timestamp, host, normalised path, method, status, duration and error class, leaving out queries, headers and payloads.

## What not to do

Reading through those calls, I’m tempted to write a client.

Sending an HTTP request would be the easy part. An electronic prescription carries my signature and requires authorisation and an audit trail under regional and national rules. It affects the pharmacy/CUP system and the patient’s administrative record.

Using endpoints observed in the browser as though they were public APIs would import into the practice system:

- credentials or session tokens;
- role and structure logic;
- signature or consent semantics;
- undocumented regional error handling;
- risk of duplication or improper cancellation;
- responsibility for complete prescription payloads.

## Conclusion: PRREG improves the portal, not the boundary

PRREG lets me type what I want to prescribe. I can now follow more of the search, mapping, checks and partitioning that go into preparing a prescription, including where the process can stall.

As long as I’m using the authenticated web app I’ll stick with assisted handoff. MediFlow can open the module, save me some retyping and record only the outcomes I confirm. It can’t fix portal timeouts, retain regional secrets or treat these calls as an API contract. Direct integration would need documentation and authorisation from SISS. If I’m still unsure after submitting, the regional system is where I have to look for the prescription.
