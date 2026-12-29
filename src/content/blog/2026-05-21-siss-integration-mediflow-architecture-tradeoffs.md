---
title: "Why MediFlow opens the SISS portal when I write a prescription"
description: "I traced a prescription through Lombardy’s regional portal, from the doctor’s signature to the prescription number, to see which steps might belong in MediFlow."
chiosa: "I’ve signed in to see the patient’s record. Why sign in again to prescribe?"
pubDate: 2026-05-21
tags: ["mediflow", "healthcare", "architecture"]
draft: false
lang: en
translation: "2026-05-21-mappatura-siss"
---

> **Methodological note.** I used browser traffic from a production session and published material on electronic prescribing. These notes on Lombardy’s SISS portal have no regulatory standing and cannot substitute for the regional operator’s specifications. I may have misidentified endpoints, call sequences, payload formats or who handles authentication and signing. Any of these can change without notice.

When the portal keeps spinning and I’m still waiting for a prescription number, it’s hard to tell where things went wrong. All I’m expecting is a fifteen-digit **NRE** (Numero Ricetta Elettronica, Electronic Prescription Number). A **pharmacy** uses it to dispense a medicine. For specialist care it goes to the **CUP** (Centro Unico di Prenotazione, Single Booking Centre) or the local or regional booking system.

At least four things have to work before I get that number. The system has to identify me, the region has to authorise me to prescribe, the prescription needs a qualified electronic signature and it has to be registered with **Sistema TS** (Sistema Tessera Sanitaria, Health Card System). SOGEI runs it on behalf of MEF (Ministero dell’Economia e delle Finanze, Ministry of Economy and Finance).

I’ve spent the last few weeks tracing and implementing the handoff from MediFlow to Regione Lombardia’s **SISS** (Sistema Informativo Socio Sanitario, Socio-Health Information System). I wanted to know where we get stuck and what we’d gain from a prescribing UI (user interface) inside the patient record.

> **Acronym note.** I spell out each acronym when it first appears. Here are the ones that come up most often: NRE (Numero Ricetta Elettronica), IUP (Identificativo Univoco di Prescrizione, regional Unique Prescription Identifier), SAC (Sistema di Accoglienza Centrale, Central Reception System, on the Sistema TS side), SAR (Sistema di Accoglienza Regionale, Regional Reception System, on the SISS side), CNS (Carta Nazionale dei Servizi, National Services Card), TS-CNS (Tessera Sanitaria con funzioni di CNS, Health Card with CNS functions), CUP (Centro Unico di Prenotazione), PHI (Protected Health Information), AgID (Agenzia per l'Italia Digitale, Agency for Digital Italy) and AIC (Autorizzazione all'Immissione in Commercio, marketing authorisation code for a medicine).

## Prescriber identity: CNS, remote signing and why they matter to practice systems

When I open the portal, how does SISS know who’s prescribing?

Authentication to SISS rests on a **strong digital identity**: in Lombardy, typically CNS (Carta Nazionale dei Servizi) or TS-CNS (Tessera Sanitaria con funzioni di CNS) read from a smart card through a USB reader, with OTP (One-Time Password) delegation possible in some configurations. Identity is not just a login: the smart card contains X.509 certificates that allow the prescriber to perform legally relevant acts, including the qualified electronic signature on prescriptions.

This is where **remote signing** comes in. In many Lombardy scenarios, the smart card is not used for every act. Instead, the prescriber has a qualified signing certificate stored in an **HSM** (Hardware Security Module, a physical cryptographic device that keeps private keys from being extracted) at an AgID-accredited certification provider. Recurring names in the Italian market are Aruba, InfoCert, Namirial and Intesi Group. Each signature is activated through a static PIN plus a dynamic OTP, typically via a TOTP (Time-based One-Time Password, a six-digit code that changes every 30 seconds, the Google Authenticator standard) app or SMS.

Under the hood, the certification provider's API exposes a signing function that receives the document's **hash** (the cryptographic fingerprint, calculated client-side so the whole document does not have to be transferred) and returns the signed block. Technically, the signed payload is **PKCS#7** (the Cryptographic Message Syntax standard, a container linking the document, signature and signer's certificate) wrapped in two formats: **PAdES** (PDF Advanced Electronic Signature, for PDF documents) or **CAdES** (CMS Advanced Electronic Signature, for XML payloads such as electronic prescriptions). Access to the HSM generally happens through the provider's proprietary REST API or, in more traditional deployments, through **PKCS#11** (a standard API for communicating with cryptographic devices, originally created for smart cards and simulated here in software). The signature remains granular for each act, but the authorisation session (consent to sign) can extend over a time window or declared set of operations, effectively reducing the number of OTPs to type.

For a practice system, the same identity that signs prescriptions **can be used to authenticate the prescriber to third-party services**, provided the provider exposes a compliant mechanism. There are three realistic patterns:

1. **SPID/CIE federation.** When the third-party service registers as a SAML (Security Assertion Markup Language, the XML standard for exchanging identity assertions between IdP and SP) *Service Provider*, it can accept login with SPID (Sistema Pubblico di Identità Digitale, Public Digital Identity System) or CIE (Carta d'Identità Elettronica, Electronic Identity Card).
2. **OAuth2 with OpenID Connect (OIDC).** A regional *Identity Provider* (IdP) issues a JWT (JSON Web Token) to the practice system. The qualified signing certificate can be bound to the token as *proof-of-possession*: the JWT `cnf` (confirmation) claim contains `x5t#S256`, the SHA-256 hash of the prescriber's X.509 certificate. The recipient of the token can verify that the presenter also possesses the corresponding private key.
3. **Mutual TLS server-to-server.** The practice system's backend and the regional backend authenticate one another with X.509 certificates issued by a recognised CA (Certification Authority). No username/password, no token: the channel itself is the authentication.

In any case, remote signing does more than sign: it certifies a verified identity, with a chain of trust anchored at AgID, and that identity can be reused to obtain an application session token. Real-time certificate validity checking remains the relying party's responsibility: it queries the certification provider through **OCSP** (Online Certificate Status Protocol, an HTTP query asking "is this certificate still valid?"), with a fallback to **CRL** (Certificate Revocation List, a periodic list of revoked certificates that is slower but always available).

If SISS accepted the identity I already use to sign when I work in MediFlow, I could sign in once and prescribe from the record. Today I have to log in to the portal and enter the details by hand.

> What remains to be understood (and I do not verify it in this post) is **under what conditions the regional operator accepts remote-signing credentials as an application-session token**. Whether a dedicated interface is possible also depends on the answer.

### SAR, SAC and the qualified signature: three layers not to confuse

Once the system has identified the doctor we can follow the prescription. Each step has its own operator, data format and ways to fail.

- **SAC (Sistema di Accoglienza Centrale).** This is the national node operated by SOGEI (the MEF's IT company) for the Sistema TS. It receives the electronic prescription as XML in the format published by MEF, returns the NRE and maintains the prescription life-cycle state (issued, taken in charge, dispensed, cancelled). It is the authoritative reference for pharmacies and CUPs which, during dispensing or booking, query SAC by NRE to retrieve the signed prescription.
- **SAR (Sistema di Accoglienza Regionale).** This is the regional intermediary between the systems of healthcare organisations/practice systems and SAC. In Lombardy, SAR lives inside SISS and has two functions: route prescriptions to the national SAC and keep a regional mirror of flows for reporting, expenditure governance and regional dispensing. When the SISS portal calls `registraPrescrizione`, SAR receives, normalises, signs if necessary and forwards to SAC. SAR is also responsible for the regional IUP.
- **Qualified signature on the act.** The electronic prescription travels as XML signed according to MEF specifications (CAdES signature on the payload, compliant with **CAD**, Codice dell'Amministrazione Digitale, Legislative Decree 82/2005, and the European **eIDAS** Regulation no. 910/2014, which governs electronic identity and trust services between Member States). Operationally, the signature can be applied at two distinct moments: by the prescriber, through their remote-signing certificate, on the individual act, or by SAR on the prescriber's behalf, in a server-side signing arrangement where the CNS session counts as consent to sign within a defined perimeter. Which model applies to a given prescription depends on regional configuration and prescription type. It is not publicly documented and must be inferred from observed behaviour.

Without the portal I’d have to manage sessions with the regional IdP (Identity Provider), routing and signing with SAR, and qualified signatures with the certification provider whenever SAR couldn’t take that on. All three have their own SLAs (Service Level Agreements), downtimes and error formats. The cost of handling all that in a native client is one reason I favour handoff for now.

## The current SISS portal: legacy SPA, jsonBroker and the browser session as the only channel

The portal is a **SPA** (Single Page Application). It loads one HTML page and uses JavaScript to update the contents without changing the URL. It uses **jQuery Mobile**, a touchscreen framework dating back to around 2010, once widely used for "mobile-friendly" sites and now unmaintained.

I keep seeing the same address in the browser, `POST /prescrizione/jsonBroker`. To tell the requests apart I have to look at the `operation` parameter. The value of `operation` in the JSON body tells the server which function to run. This is an **RPC** (Remote Procedure Call), a simpler, less documented variant of **JSON-RPC** in which the client calls a server function as if it were local.

From sign-in to the point where I get the NRE, the broker relies on regional domain cookies and a live browser session.

Building a *native* client (server-to-server, without going through the browser) in MediFlow today would mean rebuilding two parallel layers: the SISS session with server-side CNS authentication, and the downstream conversation with Sistema TS/SOGEI for registering the electronic prescription. Both would require formal accreditation as a third-party application with the regional operator, server-side X.509 certificate management and a **PHI** (Protected Health Information, personal health data subject to GDPR Article 9 and the Italian Data Protection Authority's guidance) processing perimeter much broader than the one currently needed by the practice system.

I’ve kept draft preparation in MediFlow’s local *Draft Builder*. The SISS portal issues the prescription.

<figure class="mermaid" role="img" aria-label="Flow diagram: from preparing the draft in MediFlow to issuing the NRE on the SISS portal, with reconciliation through the NRE.">

```text
MediFlow: prepare draft
  -> validate patient
  -> generate audit ID
  -> handoff: copy tax code and launch
  -> open SISS web app
  -> paste tax code and complete prescription
  -> issue NRE from Sistema TS + regional IUP
  -> MediFlow: reconcile through NRE
```

<figcaption>The flow remains an assisted handoff. The diagram shows where each party’s responsibilities lie. It is not an integration specification.</figcaption>
</figure>

## Assisted handoff: copying the tax code, two panels and synchronous RPCs on the broker

I keep the clinical information open on the left and work in SISS on the right. When MediFlow opens the portal it copies the patient’s Codice Fiscale (tax code) to the clipboard so I can paste it into the patient search.

Using the system clipboard (the Windows/macOS "clipboard") as a handoff channel is a conscious compromise. It reduces operational friction but introduces a small risk perimeter: *clipboard hijacking* by other applications that read the clipboard without the user noticing, or persistence of the tax code in third-party clipboard managers (utilities that keep clipboard history). MediFlow clears the buffer after a short **TTL** (Time-To-Live) and the plan is to replace it with a `mediflow://` protocol registered at OS level, a custom URL scheme (like `mailto:` or `tel:`) that the operating system associates with the practice system and uses to pass data directly without going through the clipboard.

Once I’ve found the patient I wait for the service search and then for registration. In the traffic I saw, calls to `jsonBroker` were **synchronous**. Each operation had its own RPC to the same address and the next call waited for the response. I saw no parallel calls or *batching* (combining operations in one request). Sitting at the screen, I wait for the sum of those round trips.

<figure class="mermaid" role="img" aria-label="Sequence diagram: prescriber, SISS browser application, jsonBroker and Sistema TS exchange patient, service and prescription data.">

```text
Prescriber -> SISS SPA (browser): enter tax code
SISS SPA -> jsonBroker: POST identificaCittadino
jsonBroker -> SISS SPA: demographics + exemptions

Prescriber -> SISS SPA: search service in regional catalogue
SISS SPA -> jsonBroker: POST getPrestazioni
jsonBroker -> SISS SPA: service codes + eligibility

Prescriber -> SISS SPA: confirm priority, question and notes
SISS SPA -> jsonBroker: POST registraPrescrizione
jsonBroker -> Sistema TS / SOGEI: send electronic prescription
Sistema TS / SOGEI -> jsonBroker: NRE (15 digits)
jsonBroker -> SISS SPA: NRE + regional IUP
```

<figcaption>The operation names are descriptive labels consistent with the observed payload, not official identifiers.</figcaption>
</figure>

> The operation names (`identificaCittadino`, `getPrestazioni`, `registraPrescrizione`) are descriptive labels consistent with the observed payload, not official identifiers. The broker exposes an RPC-like structure dispatched through an `operation` parameter or equivalent.

The portal returns two identifiers together. They serve different purposes.

- **NRE.** Numero Ricetta Elettronica, 15 digits, generated by Sistema TS and serving as the national identifier for the electronic prescription. It is the code the dispensing point uses to download the prescription from SAC. **Important:** the "dispensing point" changes according to the prescription's nature. For a pharmaceutical prescription, the NRE is read by the **pharmacy** during dispensing. For a specialist prescription, the NRE is read by the **CUP** (or the regional/company booking system) when it takes charge of the request. The same identifier, two different circuits, two different downstream counterparts.
- **IUP.** A regional Identificativo Univoco di Prescrizione, useful for reconciliation inside SISS and for Lombardy reporting flows, but not sufficient for dispensing outside the regional circuit.

As I type, the portal needs to distinguish **medicines from specialist services**. That determines which catalogue to search (the AIC medicines database or the specialist services tariff schedule) and where the prescription goes next. I’ll come back to how PRREG handles this in another post.

The MediFlow adapter is designed to **retain neither credentials nor regional session state**. It only detects failovers in the Lombardy infrastructure. When the SISS portal returns a timeout or error on `registraPrescrizione`, the MediFlow draft is restored to *not issued*, to avoid false certainty that a prescription exists. A routing error on a medicine is an adverse event with clear responsibility.

## The open-source practice-system pattern: handoff through the SISS menu and the arrival of PRREG

This is common in Lombardy, particularly among open-source outpatient systems and small suppliers without a route to SISS accreditation. The software prepares a draft, copies the Codice Fiscale and opens the **SISS menu** ([operatorisiss.servizirl.it/menusiss](https://operatorisiss.servizirl.it/menusiss/#)) in the browser. From there the prescriber uses the "stock" interface Regione Lombardia provides for authenticated staff.

The regional operator handles the formal integration and the practice software stays out of issuing prescriptions. A little inelegant, perhaps, but it works even for something an MMG (general practitioner) wrote over a weekend.

The significant change under way is the arrival of **Prescrittivo Regionale (PRREG) Produzione**, exposed by the SISS menu next to the old module. PRREG is the new stock interface presumably intended to replace the historical prescribing module based on `jsonBroker`. The observed differences are not merely cosmetic:

- **Free-text service field.** Where the old portal first asked the prescriber to choose the branch (pharmaceutical or specialist) and then search the relevant catalogue, PRREG accepts one text input. The user writes what they intend to prescribe and the backend classifies it.
- **Downstream semantic understanding.** The interface tries to infer from the free string whether it is a medicine, specialist service or compound set, applying the required fields only after classification (dose and posology for a medicine, diagnostic question and priority for a specialist service). Cognitive friction moves from "which branch are we in?" to the clinical content itself. Classification is not merely cosmetic: it also determines the downstream NRE recipient, namely whether dispensing will be handled by a pharmacy or CUP. A classification error upstream is paid for in routing.
- **Fewer mandatory clicks.** Several steps in the old flow (branch selection, eligibility confirmation and intermediate saving) are collapsed or made implicit.

To get the new interface I just choose PRREG in the SISS menu instead of the old module. I can still copy the tax code and get the benefit of the changes without editing a line of MediFlow.

As far as I could see, classification still happens inside the web app. I found no API that would let me offer those suggestions in the patient record.

> A deep dive into PRREG's behaviour (free-text classification, handling of multidisciplinary prescriptions, the map of observed XHR calls, payload differences from the old broker and behaviour around priority and diagnostic question) will be the subject of a **dedicated post due out soon**.

## Three operational frictions: double authentication, partial double entry and perceived latency

As a prescriber I notice the compromise at three points.

1. **Double authentication.** The doctor is already authenticated to the practice system but must authenticate again to the SISS portal, even when the same active remote signature could already serve as proof of identity.
2. **Partial double entry.** The tax code passes through the clipboard, but the other clinical information (diagnostic question, service codes and priority) is transcribed by sight into the portal because `jsonBroker` is not a public API the practice system can use.
3. **Perceived latency.** The broker's synchronous RPCs, added to the load of the legacy SPA, make operations that are conceptually lookups and inserts feel heavy. The doctor experiences the portal as "slow", and that slowness moves into the schedule.

## Breakout scenario: UI in the practice system, identity through remote signing and regional APIs

To prescribe in MediFlow I’d need a UI that covers the minimum information required on an electronic prescription. I’m imagining a documented API that would let me present the doctor’s remote signing identity as a session token, use the regional SAR for routing and contact Sistema TS for registration and the NRE.

For a system designed in 2026 I’d consider the following protocols.

- **Accreditation of the practice system as an OAuth2/OIDC client** towards a regional IdP. OAuth2 is the standard framework for delegating access to protected resources. OIDC (OpenID Connect) is the layer built on OAuth2 that adds actual authentication. Two distinct grant types would be used: `client_credentials` for server-to-server calls without an active user session (for example, nightly catalogue synchronisation), and `authorization_code` with **PKCE** (Proof Key for Code Exchange, RFC 7636, a security extension preventing interception of the authorisation code even on public clients such as desktop apps) for acts requiring human intervention, such as signing. The remote-signing certificate would be presented as proof of possession: the JWT token's `cnf` (confirmation) claim contains `x5t#S256`, the SHA-256 hash of the X.509 certificate, so the recipient can verify the link between token and the prescriber's qualified certificate.
- **Mutual TLS (mTLS)** on the server-to-server channel between the practice system backend and SAR, with X.509 certificates issued by the regional CA at accreditation. Unlike classic TLS, where only the server presents a certificate, in mTLS *both* parties authenticate one another. It is the pattern already used between healthcare operators and Sistema TS, and has the advantage of making each call auditable on the regional side.
- **Signed webhooks** for asynchronous events (prescription taken in charge, dispensed or cancelled). A *webhook* is an HTTP call SAR sends to the practice system when something happens, the reverse of the normal client-server flow: instead of having the practice system poll the status of every NRE (repeatedly asking "has anything changed?"), SAR notifies it proactively. To prevent forgery and replay, the payload travels with an **HMAC** (Hash-based Message Authentication Code, a symmetric signature calculated with a secret shared by both parties), with anti-replay protection from a *nonce* (a number used once) and a timestamp the recipient checks for recency.
- **Local caching of the nomenclature and catalogues.** The **AIC** database (Autorizzazione all'Immissione in Commercio, the unique code assigned by AIFA to each authorised medicine pack in Italy), the tariff nomenclature for outpatient specialist services (the national and regional list of services deliverable through the SSN, with their cost charged to the national health service) and exemption codes. With nightly differential synchronisation (downloading only differences from the last local copy), eligibility lookups become local operations and SISS calls are reduced to writes (prescription registration).

Here’s how I’d expect that to affect day-to-day work.

- One authentication per work shift. The signing PIN is entered once, and the OTP is triggered for individual acts as it already is for signed documents, but not also for re-entering the portal.
- Demographic and eligibility lookups run by the practice system in the background, so it stops "waiting for SISS" for read operations.
- Multiple prescriptions in sequence from the same clinical screen, with NREs collected and reconciled in batch in the diary, possibly with cumulative signing (one OTP authorising a declared set).
- A smaller operational PHI surface on the clipboard, because the data no longer passes through the system clipboard.
- End-to-end clinical traceability in the practice-system diary, with prescription state updated in real time through webhooks instead of reconstructed later by the prescriber.

For now this is a design exercise. The regional operator would have to agree to offer a channel with published SLAs and a route to accreditation that new suppliers could realistically follow.

## Downstream reconciliation: the NRE as key, idempotency and a minimal PHI perimeter

Today, once the portal issues the prescription, I copy the NRE and MediFlow updates the clinical notes. The update is **idempotent for a given NRE**. Confirming the same number twice neither duplicates the entry nor triggers another submission. MediFlow is authoritative for the notes, SISS for the prescription.

That limits the health information (PHI) I keep from the portal to the link between patient, prescription and NRE. The full prescription stays within SISS/Sistema TS under the regional data controller’s rules.

## Handoff vs native client: comparison across four dimensions (accreditation, PHI, robustness and ergonomics)

I compared the two options on four counts.

| Dimension | Handoff (chosen) | Native client |
| --- | --- | --- |
| Accreditation | None: the prescriber uses their own SISS credentials | Requires regional application accreditation and/or an agreement with Sistema TS |
| PHI surface | Minimal: MediFlow sees only the tax code and local draft | Extended: the application directly handles electronic prescriptions |
| Robustness to API change | High: the portal remains the human-use channel | Low: any `jsonBroker` revision can break the integration |
| Prescriber ergonomics | Medium: two panels, assisted paste | High: a linear flow in the practice system alone |

As a doctor I’d prefer the convenience of a native client. As a developer I favour handoff for the first three reasons in the table. If Regione Lombardia offered a documented interface with accreditation, I’d give the native client the edge on reliability and consider it viable.

## When to reverse the choice: three assumptions to monitor

I’d reconsider if any of these three conditions changed.

1. The SISS portal continues to be available as the primary prescribing channel, without a decommissioning announcement in the near term.
2. The regional authentication middleware does not introduce frictions that outweigh the benefit of handoff (frequent re-authentication, aggressive session expiry).
3. Prescribing volume per doctor remains in the tens per day, where copying and pasting the tax code is not the bottleneck.

If any of these assumptions fails, especially the first, it makes sense to invest in a native client, with all the accreditation work that entails.

## Limits of this reconstruction and what to verify yourself

If you’re considering the same approach for another system, check which calls your own installation makes and ask Lombardia Informatica/ARIA about accreditation. The part of these notes I’d reuse is the method of observation.
