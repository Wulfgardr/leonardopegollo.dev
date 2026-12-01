import { statoMediflow as stato } from './mediflow-stato.mjs';

const pubblicata = stato.stage === 'published';

export const testiMediflow = {
  it: {
    presentazione: "MediFlow è una cartella clinica gratuita e a codice aperto per l'ambulatorio e la medicina territoriale. Tiene l'archivio sul tuo computer e funziona anche senza intelligenza artificiale.",
    stato: pubblicata
      ? `La ${stato.published} è pubblicata.`
      : `Oggi è pubblicata la ${stato.published}. La ${stato.upcoming} è in preparazione.`,
    nota: pubblicata ? { testo: 'Nota di rilascio →', url: stato.releaseUrl } : null,
  },
  en: {
    presentazione: 'MediFlow is a free and open-source medical record for outpatient practice and community healthcare. It keeps the archive on your computer and works even without artificial intelligence.',
    stato: pubblicata
      ? `Version ${stato.published} is available.`
      : `Version ${stato.published} is currently available. Version ${stato.upcoming} is in preparation.`,
    nota: pubblicata ? { testo: 'Release notes →', url: stato.releaseUrl } : null,
  },
};
