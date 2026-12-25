---
title: "Di chi è il software della sanità pubblica?"
description: "Sviluppando MediFlow mi chiedo quanto possiamo incidere sugli strumenti del Servizio sanitario nazionale e chi si prenderebbe cura del codice se fosse pubblico."
chiosa: "Chi decide come si prescrive?"
pubDate: 2026-09-09
tags: ["sanità pubblica", "mediflow", "open source"]
draft: false
lang: it
translation: "2026-09-09-who-owns-the-tools-of-healthcare"
---

A forza di prescrivere nello stesso modo, faccio fatica a distinguere i passaggi che servono per fare una ricetta da quelli che servono per farla con quel particolare prescrittivo. Con la cartella clinica o con il programma che uso per leggere un referto mi succede più o meno la stessa cosa.

È uno dei motivi per cui mi diverte sviluppare MediFlow. Se il master di management mi ha insegnato qualcosa, è a mettere il naso nelle operations. Provare a rifare uno strumento che uso tutti i giorni è un modo abbastanza istruttivo di farlo.

Ora che cerco di finire la 0.8.6, ad esempio, mi ritrovo a ragionare su cosa comporti mettere in esercizio una cartella nella quale passano i dati sanitari di una persona. Chi li controlla? Chi risponde di come vengono trattati? Secondo me della scalabilità di un prodotto in sanità fa parte anche la capacità di rispondere a queste domande man mano che aumenta il numero di persone che lo usano.

## Un progetto amatoriale, una domanda pubblica

MediFlow è un progetto amatoriale. Mi piacerebbe che servisse anche a discutere di come si potrebbe fare una piattaforma sanitaria pubblica e open source, sulla quale potessero esprimersi sia gli sviluppatori e le sviluppatrici sia chi ci deve lavorare.

Si discute da tempo, nelle aziende, se passare da Microsoft ad OpenOffice o LibreOffice per dipendere meno dal fornitore, spendere meno e decidere in quali formati conservare i propri documenti. Chiunque abbia dovuto fare i conti con qualche piccola incompatibilità sa quanto possa pesare, se si ripresenta tutti i giorni. In sanità, ammesso che il file si apra, vorrei essere ragionevolmente sicuro che chi lo legge attribuisca alle informazioni lo stesso significato di chi le ha scritte.

Se il codice è pubblico posso anche chiedere a qualcuno che non ha partecipato allo sviluppo di andare a vedere come viene trattato quel dato. Bisogna poi che qualcuno lo faccia, che verifichi le modifiche e che si occupi della manutenzione. Magari diventa più semplice anche raccogliere un suggerimento da chi usa il programma.

C’è qualcosa in questa idea di sviluppo democratico, popolare potremmo dire, che ritrovo nello spirito del Servizio sanitario nazionale. A patto di sapere chi decide cosa accettare e chi si assume la responsabilità di mettere e mantenere in esercizio il software.

## La robustezza si vede nel lavoro quotidiano

Se manca la connessione, mi piacerebbe poter finire un referto, esportare i dati di un paziente ed usare le codifiche che ho già sul computer. Per le funzioni che dipendono da un servizio esterno il discorso ovviamente cambia.

Penso ad un’unità di strada, ad un’attività della Croce Rossa o ad un intervento sul territorio. Non occorre andare a cercare un contesto a basse risorse per porsi il problema. Che MediFlow sia adatto a questi usi resta da verificare.

Mi chiedo anche quanto spazio diamo, in una scuola di specialità in sanità pubblica, allo studio di ciò che permette materialmente di erogare un servizio. Mi sembra difficile ragionare di organizzazione sanitaria rimanendo sempre sui massimi sistemi.

Possiamo avere pareti, personale ed attività pubbliche. Mi piacerebbe che ci ponessimo il problema della proprietà anche per l’infrastruttura tecnologica, magari regionale o finanche nazionale. Poterne esaminare il codice sarebbe già una delle condizioni per farla davvero di tutti. Da sola, ovviamente, non ne determina la proprietà.

## Quando il feedback incontra un limite

Sono prima di tutto un medico e, in seconda battuta, un appassionato di tecnologia. Ci sono persone decisamente più titolate di me per sviluppare software. Negli anni mi è però capitato di essere interpellato, in quanto utilizzatore, nello sviluppo di piattaforme regionali, software e servizi. Mi è spesso riuscito abbastanza difficile accettare quanto poco incidessero i nostri suggerimenti.

Non pensavo che la mia opinione dovesse avere chissà quali conseguenze. Il bisogno però c’era, per me come per tanti colleghi e colleghe. A volte sembrava che per esaudire una richiesta ci fossero ostacoli tecnici enormi. Da dove stavo io era difficile capire quanto dipendesse dalla tecnologia e quanto dai contratti, dalle risorse o dalle priorità.

Oggi, con gli strumenti di sviluppo assistito e con un filo di buona volontà nel mettersi a studiare cose che esulano dal proprio mestiere, si può provare a realizzare un’idea per la quale prima sarebbe stato difficile mettere insieme competenze, tempo e denaro. Resta a me capire cosa ho fatto, dove può non funzionare e come verificarlo.

Fra l’altro, alcune delle cose che mi appassionano di più il paziente probabilmente non le vedrà mai. Penso a come dialogano fra loro le strutture che raccolgono i dati e a quanto di quel lavoro serva perché un’informazione compaia nel posto giusto della cartella.

## Ridurre la distanza

I boati delle innovazioni tecnologiche arrivano spesso un po’ attutiti nella sanità e nella pubblica amministrazione. Ci danno il tempo di digerire qualche novità, a volte anche di perderne parte dei benefici. Dei sistemi intelligenti mi interessa fra l’altro la possibilità che diano più voce a chi lavora nei servizi, personale sanitario ed amministrativo, e naturalmente ai pazienti.

Sul controllo e lo scambio dei dati sanitari abbiamo già un riferimento europeo, lo [European Health Data Space](https://health.ec.europa.eu/ehealth-digital-health-and-care/european-health-data-space-regulation-ehds_en), che si applicherà progressivamente. Non prevede di rendere open source tutta la sanità e da quanto ho scritto non discende alcuna conformità di MediFlow.

Trovo bella l’idea che fra i disegni di un organismo di queste dimensioni e quello che può fare un singolo ci sia un po’ meno distanza. Posso far vedere come ho immaginato una cartella e qualcuno può spiegarmi, cartella alla mano, perché non funzionerebbe.

Può benissimo darsi che MediFlow mi sembri così interessante perché lo sto sviluppando io. Se anche alla fine venisse piuttosto male, mi piacerebbe che fosse servito almeno a discutere di quanto debba essere pubblica la sanità anche negli strumenti con cui lavora.
