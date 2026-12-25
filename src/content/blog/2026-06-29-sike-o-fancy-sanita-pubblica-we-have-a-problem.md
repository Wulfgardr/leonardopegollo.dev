---
title: "Sike-o-fancy, ovvero l’AI che dà ragione a chi fa sanità pubblica"
description: "Un indicatore discutibile può fare un’ottima figura in una slide. Qualche preoccupazione, verosimilmente erronea, sulla facilità con cui oggi riusciamo a prepararla."
chiosa: "E se i dati mancanti fossero proprio quello che dovevamo studiare?"
pubDate: 2026-06-29
tags: ["sanità pubblica", "ai", "metodologia"]
draft: false
lang: it
translation: "2026-06-29-sike-or-fancy-public-health-we-have-a-problem"
---

> **Nota metodologica.** Ho letto qualche discussione recente su piattaforme diverse e ripescato alcuni riferimenti che conoscevo. Sono quattro chiacchiere da sotto la doccia, magari con qualche fonte in più di una chiacchiera vera. Per una revisione sistematica occorrerebbe ben altro.

In questi giorni nella mia timeline ci si scanna abbastanza allegramente su modelli aperti e chiusi, open weights e modelli proprietari di frontiera, AI locale ed API cloud. Con gli entusiasmi del caso per Z.ai, DeepSeek e xAI, gli spauracchi alla Amodei, le spacconate alla Musk e gli avvocati non richiesti della multinazionale di turno.

La cosa bella è che anche da fuori si riesce a seguire una discussione piuttosto tecnica. Qualcuno ha la pazienza di spiegare nei commenti, qualcun altro ricostruisce i precedenti in un thread, poi ci sono Grok su X e i riassunti degli altri modelli. L’ELI5 (“explain like I'm five”) è ormai una funzione implicita dell’internet tecnico.

Se vi occupate di inferenza, hardware, benchmark ed agenti avete ottime ragioni per appassionarvi. Magari il modello che vi interessa non entra in memoria, perde il contesto o funziona bene solo con una certa quantizzazione e dentro un certo harness. Con quello che costa l’hardware e con i servizi sempre più frammentati, voler far girare qualcosa in locale comincia ad essere un’esigenza abbastanza comprensibile.

Sospetto che la risposta sarà meno religiosa del dibattito. In [MediFlow](https://getmediflow.dev), ad esempio, abbiamo scelto modelli locali per trascrivere la visita, riordinare il materiale clinico e dare qualche suggerimento euristico. Sono attività che possiamo mantenere e ricontrollare in locale. Per altre valuterei di volta in volta il lavoro da fare, i dati e il rischio.

La sanità pubblica, come ogni disciplina che si rispetti e quindi sensibile alle mode, ha importato tutta la discussione, tifoserie e controcanto dei neo-luddisti compresi. Con l’aggravante che da noi è già abbastanza difficile spiegare che mestiere facciamo.

Una disciplina tendenzialmente austera, che deve qualcosa anche a certe fontanelle londinesi, si ritrova con buona parte del proprio armamentario tecnico accessibile, simulabile ed impaginabile da chiunque. In Italia poi siamo la specialità dei servizi, della prevenzione, delle vaccinazioni, del governo dei processi, dell’organizzazione, con un rapporto a volte curioso con la clinica. Mi chiedo se tutta questa potenza ci aiuterà a trovare il nostro posto o amplificherà qualche nostra insicurezza.

Quando frequento eventi in cui si parla, si ciancia e si performa sanità pubblica, spesso le cose più interessanti le sento da chi si occupa di prevenzione oncologica, di infettivologia, di malattie non trasmissibili o di salute mentale. Meno da chi sorvola il tutto con un ottimo lessico di sistema.

Prendiamo un indicatore costruito male. In mezz’ora posso avere una tabella, una bibliografia in ordine ed una slide che spiega benissimo l’andamento del servizio. Posso persino farmi scrivere un protocollo dopo aver visto i risultati. Perché la cosa mi preoccupi non occorre che il modello si inventi un solo riferimento.

Magari i dati mancanti sono il fenomeno che avremmo dovuto studiare. Magari abbiamo definito l’esito a posteriori, sbagliato popolazione o raccontato con eccessiva disinvoltura un nesso causale. Il guaio è che su quella rappresentazione del servizio si possono spostare attenzione e risorse, e su un modello di rischio poco verificato si possono prendere decisioni.

Quando ad una tavola rotonda sento dire "L'AI trasformerà la sanità" mi piacerebbe annoiarmi un po’ di più. Sentire quale parte del lavoro cambia, con quale margine di errore e sotto la responsabilità di chi. Sapere se il protocollo era registrato, se qualcuno ha validato il modello altrove e come se la cava una volta alle prese con i tempi di chi lavora e con i sistemi regionali.

Già nel 2020 una revisione del BMJ sugli studi che confrontavano il deep learning con i clinici trovava pochi trial randomizzati, molti studi non prospettici, poche prove sul campo, dati e codice difficili da ottenere. In molti lavori il rischio di bias era alto e le conclusioni andavano oltre quanto permettesse il disegno. Su come vadano gli LLM nel 2026 la revisione ci dice ovviamente poco.

Per chi volesse occuparsene, CONSORT-AI e SPIRIT-AI riguardano rispettivamente i trial e i protocolli, DECIDE-AI le prime valutazioni cliniche dei sistemi di supporto alle decisioni. Per i modelli predittivi ci sono TRIPOD+AI per il reporting e PROBAST+AI per il rischio di bias. L’OMS si occupa da anni anche di trasparenza, sicurezza, responsabilità, equità e sostenibilità.

C’è poi la compiacenza, la *sycophancy* del titolo. OpenAI ha dovuto correggere un aggiornamento di GPT-4o che aveva reso il modello troppo accomodante. Anthropic ha studiato la tendenza dei modelli ad adeguarsi alle opinioni dell’utente anche a scapito della verità.

Qui il problema mi riguarda abbastanza da vicino. Quante volte, quando scriviamo, cerchiamo davvero qualcuno che ci dia torto? Magari ci manca solo una frase un po’ più elegante per dire quello che avevamo già deciso di dire. Il modello, quasi sempre, la trova.

Io uso l’AI e continuerò ad usarla. Mi va benissimo farle confrontare una bozza con una linea guida, preparare una checklist per il protocollo, esplicitare le assunzioni, cercare incoerenze, scrivere codice riproducibile o fare una prima sintesi da verificare. Purché si possa risalire alle fonti e si sappia chi controlla e chi risponde del risultato.

In Italia conosco persone e luoghi in cui si prendono molto sul serio metodo, statistica ed organizzazione dei servizi. Abbiamo però anche una discreta produzione di convegni, tavoli, abstract ed infografiche attorno a domande ancora da precisare. In questa ritualità l’AI si inserisce benissimo. È qui che la terrei corta.

Per chi costruisce strumenti, privacy, costi, sovranità, verificabilità e lock-in continueranno ad essere ottimi motivi per discutere di modelli aperti e chiusi. Io, prima di scegliere il modello, vorrei sapere come abbiamo costruito quell’indicatore.

## Da dove ho preso gli spunti tecnici e scientifici

- Nagendran et al., "Artificial intelligence versus clinicians: systematic review of design, reporting standards, and claims of deep learning studies", BMJ 2020: https://www.bmj.com/content/368/bmj.m689
- CONSORT-AI, EQUATOR Network: https://www.equator-network.org/reporting-guidelines/consort-artificial-intelligence/
- SPIRIT-AI, EQUATOR Network: https://www.equator-network.org/reporting-guidelines/spirit-artificial-intelligence/
- DECIDE-AI, Nature Medicine 2022: https://www.nature.com/articles/s41591-022-01772-9
- TRIPOD+AI / PROBAST+AI: https://www.tripod-statement.org/tripodai
- WHO, "Ethics and governance of artificial intelligence for health", 2021: https://www.who.int/publications/i/item/9789240029200
- WHO, "Ethics and governance of artificial intelligence for health: guidance on large multi-modal models", pagina OMS aggiornata al 2025: https://www.who.int/publications/i/item/9789240084759
- OpenAI, "Sycophancy in GPT-4o: what happened and what we're doing about it": https://openai.com/index/sycophancy-in-gpt-4o/
- Anthropic, "Towards Understanding Sycophancy in Language Models": https://www.anthropic.com/research/towards-understanding-sycophancy-in-language-models
