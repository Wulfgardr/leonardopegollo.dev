import { statoMediflow as stato } from './mediflow-stato.mjs';

const pubblicata = stato.stage === 'published';

export const testiMediflow = {
  it: {
    presentazione: "Sviluppo MediFlow per l’ambulatorio e la medicina territoriale. È una cartella clinica gratuita e a codice aperto. L’archivio resta sul computer e le funzioni di intelligenza artificiale sono facoltative. Il progetto non ha una certificazione né una validazione clinica.",
    stato: pubblicata
      ? `È disponibile la versione ${stato.published}.`
      : `È disponibile la ${stato.published}. La ${stato.upcoming} è in preparazione.`,
    nota: pubblicata ? { testo: 'Nota di rilascio →', url: stato.releaseUrl } : null,
  },
  en: {
    presentazione: 'I’m developing MediFlow for outpatient clinics and community care. It’s a free, open-source medical record system. Records stay on your computer and AI features are optional. MediFlow has not been certified or clinically validated.',
    stato: pubblicata
      ? `Version ${stato.published} is available.`
      : `Version ${stato.published} is available. I’m working on ${stato.upcoming}.`,
    nota: pubblicata ? { testo: 'Release notes →', url: stato.releaseUrl } : null,
  },
};
