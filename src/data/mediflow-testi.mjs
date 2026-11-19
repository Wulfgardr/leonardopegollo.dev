import { statoMediflow as stato } from './mediflow-stato.mjs';

const pubblicata = stato.stage === 'published';

export const testiMediflow = {
  it: pubblicata
    ? {
        stato: `La ${stato.published} è pubblicata.`,
        nota: { testo: 'Nota di rilascio →', url: stato.releaseUrl },
        superfici: null,
      }
    : {
        stato: `Oggi è pubblicata la ${stato.published}. La ${stato.upcoming} è in preparazione.`,
        nota: null,
        superfici: `Per la ${stato.upcoming} sono previsti il Web su Mac, Windows e Linux e un client per Mac, ancora da collaudare nell’uso grafico.`,
      },
  en: pubblicata
    ? {
        stato: `Version ${stato.published} is available.`,
        nota: { testo: 'Release notes →', url: stato.releaseUrl },
        superfici: null,
      }
    : {
        stato: `Version ${stato.published} is currently available. Version ${stato.upcoming} is in preparation.`,
        nota: null,
        superfici: `Version ${stato.upcoming} is planned to include the Web app on Mac, Windows and Linux and a Mac client, which has yet to be tested through its graphical interface.`,
      },
};
