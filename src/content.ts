/**
 * All editable text of the site lives in this file (English and French).
 * Figures live in src/data/portfolio.json.
 */
import type { AssetType, Region, Sector, StatementKind, ThesisPart, TypeBucket } from "./data/types";

export type Lang = "en" | "fr";
export type Theme = "dark" | "light";

export interface Settings {
  name1: string;
  name2: string;
  initials: string;
  /** Link back to the main portfolio site */
  portfolioUrl: string;
  linkedin: string;
  defaultLang: Lang;
  defaultTheme: Theme;
}

export const SETTINGS: Settings = {
  name1: "Radu Ichiro",
  name2: "Serban Nakamura",
  initials: "RN",
  portfolioUrl: "https://radu-portfolio-dusky.vercel.app",
  linkedin: "https://www.linkedin.com/in/radu-ichiro-%C8%99erban-nakamura-117740278",
  defaultLang: "en",
  defaultTheme: "light"
};

export type SectionId = "performance" | "allocation" | "positions" | "method";
export type PeriodId = "1m" | "3m" | "all";
/** Highlighter colour of a label */
export type Ink = "yellow" | "green" | "pink" | "lilac" | "blue";

export interface Copy {
  /** Section names, used by the dock, the folders and the table of contents */
  sections: Record<SectionId, string>;
  langButton: string;
  langLabel: string;
  themeToDark: string;
  themeToLight: string;
  pause: string;
  play: string;
  appName: string;
  clockCity: string;
  dockLabel: string;
  backToPortfolio: string;
  sampleBanner: string;
  /** Guide cursor: short help bubbles pointing at the small controls that are easy to miss */
  hints: {
    name: string;
    close: string;
    lang: { text: string; action: string };
    dock: { text: string };
    pause: { text: string; action: string };
    themeToDark: { text: string; action: string };
    themeToLight: { text: string; action: string };
    periods: { text: string; action: string };
    chart: { text: string };
    receipt: { text: string; action: string };
    back: { text: string; action: string };
  };
  hero: {
    /** The title is written in three parts: the middle one is shown as selected text */
    titleBefore: string;
    titleSelected: string;
    titleAfter: string;
    lede: string;
    widgetTitle: string;
    keyLabel: string;
    keyNote: string;
    benchLabel: string;
    diffLabel: string;
    updated: string;
    since: string;
    menu: { label: string; target: SectionId }[];
    menuLabel: string;
  };
  contents: {
    title: string;
    intro: string;
  };
  performance: {
    file: string;
    title: string;
    intro: string;
    periods: Record<PeriodId, string>;
    periodsLabel: string;
    portfolio: string;
    benchmark: string;
    note: (benchmark: string, exchange: string) => string;
    historyNote: (date: string) => string;
    summary: (period: string, start: string, end: string, p: string, b: string) => string;
    tableCaption: string;
    date: string;
  };
  allocation: {
    file: string;
    title: string;
    intro: string;
    byType: string;
    byRegion: string;
    bySector: string;
    types: Record<TypeBucket, string>;
    regions: Record<Region, string>;
    sectors: Record<Sector, string>;
    note: string;
  };
  positions: {
    file: string;
    title: string;
    intro: string;
    shop: string;
    shopSub: string;
    ticket: string;
    item: string;
    weight: string;
    performance: string;
    types: Record<AssetType, string>;
    open: string;
    close: string;
    pending: string;
    parts: Record<ThesisPart, string>;
    kinds: Record<StatementKind, string>;
    total: string;
    subtotals: string;
    thanks: string;
    note: string;
  };
  method: {
    file: string;
    title: string;
    items: { title: string; text: string }[];
  };
  footer: {
    ctaBefore: string;
    ctaSelected: string;
    ctaAfter: string;
    ctaText: string;
    linkedin: string;
    disclaimer: string;
    source: (source: string, date: string, benchmark: string) => string;
    back: string;
    sample: string;
  };
}

export const COPY: Record<Lang, Copy> = {
  en: {
    sections: { performance: "Performance", allocation: "Allocation", positions: "Positions", method: "Method" },
    langButton: "FR",
    langLabel: "Français",
    themeToDark: "Night",
    themeToLight: "Day",
    pause: "Pause animations",
    play: "Play animations",
    appName: "Long-term portfolio",
    clockCity: "Nagoya",
    dockLabel: "Sections",
    backToPortfolio: "Portfolio",
    sampleBanner: "SAMPLE — illustrative figures, not the real account",
    hints: {
      name: "Radu",
      close: "Close the tip",
      lang: { text: "Prefer French? Switch the language here.", action: "Switch to French" },
      dock: { text: "This dock is the menu: each icon opens a section." },
      pause: { text: "Too much movement? Pause the animations here.", action: "Pause" },
      themeToDark: { text: "Reading at night? Switch to dark mode here.", action: "Try it" },
      themeToLight: { text: "Prefer a light page? Switch to day mode here.", action: "Try it" },
      periods: { text: "Change the period: 1 month, 3 months or since the start.", action: "Show 1 month" },
      chart: { text: "Move over the curve (or touch it) to read each day." },
      receipt: { text: "Tap a line of the receipt to read why I own it.", action: "Open the first line" },
      back: { text: "My full portfolio, with my experience and CV, is one click away.", action: "Go" }
    },
    hero: {
      titleBefore: "",
      titleSelected: "long-term",
      titleAfter: " portfolio",
      lede: "A 5 to 10-year horizon, regular monthly contributions, a diversified ETF core, and a smaller sleeve of growth companies.",
      widgetTitle: "Since inception",
      keyLabel: "Portfolio",
      keyNote: "Time-weighted return: monthly contributions are not counted as gains.",
      benchLabel: "MSCI World, same period",
      diffLabel: "Difference",
      updated: "Updated",
      since: "since",
      menu: [
        { label: "Compare with the MSCI World", target: "performance" },
        { label: "Open the positions", target: "positions" },
        { label: "Read the method", target: "method" }
      ],
      menuLabel: "Shortcuts"
    },
    contents: {
      title: "table of contents",
      intro: "Four files on the desk."
    },
    performance: {
      file: "performance.chart",
      title: "performance over time",
      intro: "Portfolio and MSCI World, both rebased to 100 at the start of the period.",
      periods: { "1m": "1M", "3m": "3M", all: "Since inception" },
      periodsLabel: "Period",
      portfolio: "Portfolio",
      benchmark: "MSCI World",
      note: (b, ex) => `Benchmark: ${b} (IWDA, ${ex}, in euros), which tracks the MSCI World index. Portfolio: time-weighted return in euros, after fees.`,
      historyNote: (d) => `The history starts on ${d}: shorter than the selected period.`,
      summary: (period, s, e, p, b) => `${period}, from ${s} to ${e}: portfolio ${p}, MSCI World ${b}.`,
      tableCaption: "Index levels, base 100",
      date: "Date"
    },
    allocation: {
      file: "allocation.storage",
      title: "allocation",
      intro: "How the portfolio is filled, in percent.",
      byType: "By type",
      byRegion: "By region",
      bySector: "By sector",
      types: { etf: "ETFs", stock: "Stocks", cash: "Money market & cash" },
      regions: { global: "Global", northAmerica: "North America", europe: "Europe", asia: "Asia" },
      sectors: {
        diversified: "Diversified (world index)",
        technology: "Technology",
        healthcare: "Healthcare",
        consumerStaples: "Consumer staples",
        communication: "Telecommunications",
        industrials: "Aerospace & industrials",
        gold: "Gold",
        governmentBonds: "Government bonds",
        cash: "Money market & cash"
      },
      note: "Region shows economic exposure (a world fund counts as Global), not where a fund is legally based."
    },
    positions: {
      file: "positions.receipt",
      title: "positions",
      intro: "Every line, its weight and its change since purchase. Tap a line to read the thesis.",
      shop: "RADU · INVESTMENTS",
      shopSub: "Long-term portfolio · Interactive Brokers",
      ticket: "Ticket",
      item: "Item",
      weight: "Weight",
      performance: "Since buy",
      types: { etf: "ETF", stock: "Stock", moneyMarket: "Money market", cash: "Cash" },
      open: "Show thesis",
      close: "Hide thesis",
      pending: "Thesis coming soon",
      parts: { why: "Why I own it", risk: "Risks", sell: "When I would sell" },
      kinds: { fact: "Fact", calculation: "Calc.", opinion: "Opinion", rule: "Rule" },
      total: "TOTAL",
      subtotals: "Of which",
      thanks: "Thank you · Not investment advice",
      note: "Change since purchase: price against average purchase price, in the line's trading currency, before currency effects."
    },
    method: {
      file: "method.notes",
      title: "method",
      items: [
        { title: "Limit orders only", text: "Every order sets its maximum price in advance. No market orders." },
        { title: "Monthly contributions", text: "A fixed amount every month, invested on a set date, whatever the market is doing." },
        { title: "Quarterly review", text: "Targets, lines and rules only change at the quarterly review, and every change is written down first." },
        { title: "Diversification first", text: "A world index at the core, caps on every line, and a reserve kept for falling markets." }
      ]
    },
    footer: {
      ctaBefore: "let's ",
      ctaSelected: "work",
      ctaAfter: " together",
      ctaText: "Global BBA student at NUCB, Nagoya. Looking for an investment banking internship, January to March 2027.",
      linkedin: "LinkedIn",
      disclaimer: "This is not investment advice.",
      source: (s, d, b) => `Data: ${s}, updated ${d}. Benchmark: ${b}.`,
      back: "My portfolio",
      sample: "Sample data"
    }
  },
  fr: {
    sections: { performance: "Performance", allocation: "Répartition", positions: "Positions", method: "Méthode" },
    langButton: "EN",
    langLabel: "English",
    themeToDark: "Nuit",
    themeToLight: "Jour",
    pause: "Mettre les animations en pause",
    play: "Relancer les animations",
    appName: "Portefeuille long terme",
    clockCity: "Nagoya",
    dockLabel: "Sections",
    backToPortfolio: "Portfolio",
    sampleBanner: "EXEMPLE — chiffres d'illustration, pas le vrai compte",
    hints: {
      name: "Radu",
      close: "Fermer l'astuce",
      lang: { text: "Vous préférez l'anglais ? Changez de langue ici.", action: "Passer en anglais" },
      dock: { text: "Ce dock, c'est le menu : chaque icône ouvre une section." },
      pause: { text: "Trop de mouvement ? Mettez les animations en pause ici.", action: "Pause" },
      themeToDark: { text: "Vous lisez le soir ? Passez en mode nuit ici.", action: "Essayer" },
      themeToLight: { text: "Vous préférez une page claire ? Passez en mode jour ici.", action: "Essayer" },
      periods: { text: "Changez la période : 1 mois, 3 mois ou depuis le début.", action: "Voir 1 mois" },
      chart: { text: "Passez la souris sur la courbe (ou touchez-la) pour lire chaque jour." },
      receipt: { text: "Touchez une ligne du ticket pour lire pourquoi je la détiens.", action: "Ouvrir la 1re ligne" },
      back: { text: "Mon portfolio complet, avec mon parcours et mon CV, est à un clic.", action: "Y aller" }
    },
    hero: {
      titleBefore: "portefeuille ",
      titleSelected: "long terme",
      titleAfter: "",
      lede: "Un horizon de 5 à 10 ans, des versements mensuels réguliers, un socle d'ETF diversifiés et une part plus petite de valeurs de croissance.",
      widgetTitle: "Depuis le début",
      keyLabel: "Portefeuille",
      keyNote: "Performance pondérée dans le temps : les versements mensuels ne comptent pas comme des gains.",
      benchLabel: "MSCI World, même période",
      diffLabel: "Écart",
      updated: "Mis à jour le",
      since: "depuis le",
      menu: [
        { label: "Comparer au MSCI World", target: "performance" },
        { label: "Ouvrir les positions", target: "positions" },
        { label: "Lire la méthode", target: "method" }
      ],
      menuLabel: "Raccourcis"
    },
    contents: {
      title: "sommaire",
      intro: "Quatre dossiers sur le bureau."
    },
    performance: {
      file: "performance.graphique",
      title: "performance dans le temps",
      intro: "Le portefeuille et le MSCI World, tous deux ramenés à 100 au début de la période.",
      periods: { "1m": "1 M", "3m": "3 M", all: "Depuis le début" },
      periodsLabel: "Période",
      portfolio: "Portefeuille",
      benchmark: "MSCI World",
      note: (b, ex) => `Indice de comparaison : ${b} (IWDA, ${ex}, en euros), qui suit l'indice MSCI World. Portefeuille : performance pondérée dans le temps, en euros, après frais.`,
      historyNote: (d) => `L'historique commence le ${d} : il est plus court que la période choisie.`,
      summary: (period, s, e, p, b) => `${period}, du ${s} au ${e} : portefeuille ${p}, MSCI World ${b}.`,
      tableCaption: "Niveaux en base 100",
      date: "Date"
    },
    allocation: {
      file: "repartition.stockage",
      title: "répartition",
      intro: "Comment le portefeuille est rempli, en pourcentage.",
      byType: "Par type",
      byRegion: "Par région",
      bySector: "Par secteur",
      types: { etf: "ETF", stock: "Actions", cash: "Monétaire et liquidités" },
      regions: { global: "Monde", northAmerica: "Amérique du Nord", europe: "Europe", asia: "Asie" },
      sectors: {
        diversified: "Diversifié (indice mondial)",
        technology: "Technologie",
        healthcare: "Santé",
        consumerStaples: "Consommation de base",
        communication: "Télécommunications",
        industrials: "Aéronautique et industrie",
        gold: "Or",
        governmentBonds: "Obligations d'État",
        cash: "Monétaire et liquidités"
      },
      note: "La région indique l'exposition économique (un fonds mondial compte comme « Monde »), pas le pays où le fonds est domicilié."
    },
    positions: {
      file: "positions.ticket",
      title: "positions",
      intro: "Chaque ligne, son poids et son évolution depuis l'achat. Touchez une ligne pour lire sa thèse.",
      shop: "RADU · INVESTMENTS",
      shopSub: "Portefeuille long terme · Interactive Brokers",
      ticket: "Ticket",
      item: "Article",
      weight: "Poids",
      performance: "Depuis l'achat",
      types: { etf: "ETF", stock: "Action", moneyMarket: "Monétaire", cash: "Liquidités" },
      open: "Voir la thèse",
      close: "Masquer la thèse",
      pending: "Thèse à venir",
      parts: { why: "Pourquoi je la détiens", risk: "Risques", sell: "Quand je vendrais" },
      kinds: { fact: "Fait", calculation: "Calcul", opinion: "Opinion", rule: "Règle" },
      total: "TOTAL",
      subtotals: "Dont",
      thanks: "Merci · Pas un conseil en investissement",
      note: "Évolution depuis l'achat : cours comparé au prix d'achat moyen, dans la devise de cotation de la ligne, hors effet de change."
    },
    method: {
      file: "methode.notes",
      title: "méthode",
      items: [
        { title: "Ordres à cours limité seulement", text: "Chaque ordre fixe à l'avance son prix maximum. Jamais d'ordre au marché." },
        { title: "Versements mensuels", text: "Un montant fixe chaque mois, investi à date fixe, quel que soit le marché." },
        { title: "Revue trimestrielle", text: "Les cibles, les lignes et les règles ne changent qu'à la revue trimestrielle, et chaque changement est d'abord écrit." },
        { title: "La diversification avant tout", text: "Un indice mondial au cœur, un plafond pour chaque ligne et une réserve gardée pour les marchés en baisse." }
      ]
    },
    footer: {
      ctaBefore: "travaillons ",
      ctaSelected: "ensemble",
      ctaAfter: "",
      ctaText: "Étudiant en Global BBA à la NUCB, à Nagoya. Je cherche un stage en banque d'investissement, de janvier à mars 2027.",
      linkedin: "LinkedIn",
      disclaimer: "Ceci n'est pas un conseil en investissement.",
      source: (s, d, b) => `Données : ${s}, mises à jour le ${d}. Indice de comparaison : ${b}.`,
      back: "Mon portfolio",
      sample: "Données d'exemple"
    }
  }
};

/** Order of the sections, with their file icon and highlighter colour */
export const SECTION_ORDER: { id: SectionId; ink: Ink }[] = [
  { id: "performance", ink: "lilac" },
  { id: "allocation", ink: "green" },
  { id: "positions", ink: "yellow" },
  { id: "method", ink: "pink" }
];
