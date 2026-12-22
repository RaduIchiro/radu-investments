/**
 * All editable text of the site lives in this file (English and French).
 * Figures live in src/data/portfolio.json.
 */
import type { AssetType, IndexId, Region, Sector, StatementKind, ThesisPart, TypeBucket } from "./data/types";

export type Lang = "en" | "fr";
export type Theme = "dark" | "light";

export interface Settings {
  name1: string;
  name2: string;
  initials: string;
  /** Link back to the main portfolio site */
  portfolioUrl: string;
  linkedin: string;
  email: string;
  defaultLang: Lang;
  defaultTheme: Theme;
}

export const SETTINGS: Settings = {
  name1: "Radu Ichiro",
  name2: "Serban Nakamura",
  initials: "RN",
  portfolioUrl: "https://radu-portfolio-dusky.vercel.app",
  linkedin: "https://www.linkedin.com/in/radu-ichiro-serban-nakamura-117740278/",
  email: "radu.ichiro@gmail.com",
  defaultLang: "en",
  defaultTheme: "dark"
};

export type SectionId = "performance" | "allocation" | "positions" | "closed" | "method";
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
    pause: { text: string; action: string };
    chart: { text: string };
    receipt: { text: string; action: string };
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
    benchLabel: (index: string) => string;
    diffLabel: string;
    updated: string;
    since: string;
    menu: { label: string; target: SectionId }[];
    menuLabel: string;
    /** Little bubble shown when the demo cursor copies the key figure */
    demoCopied: string;
    /** Name tag of the second demo cursor, which stands for Claude (the AI assistant) */
    demoClaude: string;
    /** What Claude's name tag says for a moment when a visitor clicks that cursor */
    demoClaudeHello: string;
  };
  contents: {
    title: string;
  };
  performance: {
    file: string;
    title: string;
    periods: Record<PeriodId, string>;
    periodsLabel: string;
    portfolio: string;
    /** names of the two indices the visitor can compare with */
    indexes: Record<IndexId, string>;
    compareLabel: string;
    note: (index: string, fund: string, ticker: string, exchange: string) => string;
    historyNote: (date: string) => string;
    summary: (period: string, start: string, end: string, p: string, b: string) => string;
    tableCaption: string;
    date: string;
    /** the river of monthly returns under the chart */
    riverTitle: string;
    riverNote: (index: string) => string;
    monthLabel: (month: string, partial: boolean) => string;
  };
  allocation: {
    file: string;
    title: string;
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
    /** Stamp struck on the ticket once the total (100 %) is printed */
    stamp: string;
    subtotals: string;
    thanks: string;
    note: string;
    /** a dividend under a line: "Dividend +0.42% net · paid 8 Dec" */
    dividend: (pct: string, paid: boolean, date: string) => string;
  };
  /** Lines bought, then entirely sold */
  closed: {
    file: string;
    title: string;
    intro: string;
    count: string;
    winners: string;
    losers: string;
    bought: string;
    sold: string;
    held: string;
    duration: (days: number) => string;
    /** "in USD" under the result */
    inCurrency: (currency: string) => string;
    whyBuy: string;
    whySell: string;
    dividend: string;
    dividendText: (pct: string, paid: boolean, date: string) => string;
    pending: string;
    stamp: string;
    empty: string;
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
    mail: string;
    copied: string;
    disclaimer: string;
    source: (source: string, date: string, benchmark: string) => string;
    back: string;
    sample: string;
  };
}

export const COPY: Record<Lang, Copy> = {
  en: {
    sections: { performance: "Performance", allocation: "Allocation", positions: "Positions", closed: "Closed", method: "Method" },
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
      pause: { text: "Too much movement? Pause the animations here.", action: "Pause" },
      chart: { text: "Move over the curve (or touch it) to read each day." },
      receipt: { text: "Tap a line of the receipt to read why I own it.", action: "Open the first line" }
    },
    hero: {
      titleBefore: "",
      titleSelected: "long-term",
      titleAfter: " portfolio",
      lede: "A 5 to 10-year horizon, regular monthly contributions, a diversified ETF core, and a smaller sleeve of growth companies.",
      widgetTitle: "Since inception",
      keyLabel: "Portfolio",
      keyNote: "Time-weighted return: monthly contributions are not counted as gains.",
      benchLabel: (i) => `${i}, same period`,
      diffLabel: "Difference",
      updated: "Updated",
      since: "since",
      menu: [
        { label: "Compare with an index", target: "performance" },
        { label: "Open the positions", target: "positions" },
        { label: "Read the method", target: "method" }
      ],
      menuLabel: "Shortcuts",
      demoCopied: "Copied",
      demoClaude: "Claude",
      demoClaudeHello: "Hello 👋"
    },
    contents: {
      title: "table of contents"
    },
    performance: {
      file: "performance.chart",
      title: "performance over time",
      periods: { "1m": "1M", "3m": "3M", all: "Since inception" },
      periodsLabel: "Period",
      portfolio: "Portfolio",
      indexes: { msci: "MSCI World", sp500: "S&P 500" },
      compareLabel: "Compare with",
      note: (i, f, tk, ex) => `Index: ${f} (${tk}, ${ex}, in euros), which tracks the ${i}. Portfolio: time-weighted return in euros, after fees.`,
      historyNote: (d) => `The history starts on ${d}: shorter than the selected period.`,
      summary: (period, s, e, p, b) => `${period}, from ${s} to ${e}: portfolio ${p}, index ${b}.`,
      tableCaption: "Index levels, base 100",
      date: "Date",
      riverTitle: "Month by month",
      riverNote: (i) => `Each stone is one calendar month: the portfolio's return that month, and the ${i}'s below it. The first month starts at inception.`,
      monthLabel: (m, partial) => (partial ? `${m} (so far)` : m)
    },
    allocation: {
      file: "allocation.storage",
      title: "allocation",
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
      stamp: "100 % ✓ CHECKED",
      subtotals: "Of which",
      thanks: "Thank you · Not investment advice",
      note: "Change since purchase: price against average purchase price, in the line's trading currency, before currency effects. Dividends: net of withholding tax, as a percentage of the average purchase price, paid or still to be received.",
      dividend: (p, paid, d) => `Dividend ${p} net · ${paid ? "paid" : "due"} ${d}`
    },
    closed: {
      file: "closed.stubs",
      title: "closed positions",
      intro: "Lines I bought, then sold entirely: gains and losses alike.",
      count: "Closed",
      winners: "Winners",
      losers: "Losers",
      bought: "Bought",
      sold: "Sold",
      held: "Held",
      duration: (d) => {
        if (d < 62) return `${d} day${d === 1 ? "" : "s"}`;
        const m = Math.round(d / 30.44);
        if (m < 24) return `${m} months`;
        const y = Math.floor(m / 12);
        const r = m % 12;
        return `${y} years${r ? ` ${r} month${r === 1 ? "" : "s"}` : ""}`;
      },
      inCurrency: (c) => `in ${c}`,
      whyBuy: "Why I bought",
      whySell: "Why I sold",
      dividend: "Dividend",
      dividendText: (p, paid, d) => `${p} net, ${paid ? "paid" : "due"} ${d}`,
      pending: "Reasons coming soon",
      stamp: "SOLD",
      empty: "No line sold entirely yet.",
      note: "Result: sales net of fees minus purchase cost including fees, divided by the purchase cost, in the line's trading currency, before currency effects. Dividends are shown apart, net of withholding tax, as a percentage of the purchase price. A partial sale stays in the positions."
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
      mail: "Email",
      copied: "Address copied",
      disclaimer: "This is not investment advice.",
      source: (s, d, b) => `Data: ${s}, updated ${d}. Benchmark: ${b}.`,
      back: "My portfolio",
      sample: "Sample data"
    }
  },
  fr: {
    sections: { performance: "Performance", allocation: "Répartition", positions: "Positions", closed: "Terminés", method: "Méthode" },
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
      pause: { text: "Trop de mouvement ? Mettez les animations en pause ici.", action: "Pause" },
      chart: { text: "Passez la souris sur la courbe (ou touchez-la) pour lire chaque jour." },
      receipt: { text: "Touchez une ligne du ticket pour lire pourquoi je la détiens.", action: "Ouvrir la 1re ligne" }
    },
    hero: {
      titleBefore: "portefeuille ",
      titleSelected: "long terme",
      titleAfter: "",
      lede: "Un horizon de 5 à 10 ans, des versements mensuels réguliers, un socle d'ETF diversifiés et une part plus petite de valeurs de croissance.",
      widgetTitle: "Depuis le début",
      keyLabel: "Portefeuille",
      keyNote: "Performance pondérée dans le temps : les versements mensuels ne comptent pas comme des gains.",
      benchLabel: (i) => `${i}, même période`,
      diffLabel: "Écart",
      updated: "Mis à jour le",
      since: "depuis le",
      menu: [
        { label: "Comparer à un indice", target: "performance" },
        { label: "Ouvrir les positions", target: "positions" },
        { label: "Lire la méthode", target: "method" }
      ],
      menuLabel: "Raccourcis",
      demoCopied: "Copié",
      demoClaude: "Claude",
      demoClaudeHello: "Bonjour 👋"
    },
    contents: {
      title: "sommaire"
    },
    performance: {
      file: "performance.graphique",
      title: "performance dans le temps",
      periods: { "1m": "1 M", "3m": "3 M", all: "Depuis le début" },
      periodsLabel: "Période",
      portfolio: "Portefeuille",
      indexes: { msci: "MSCI World", sp500: "S&P 500" },
      compareLabel: "Comparer à",
      note: (i, f, tk, ex) => `Indice : ${f} (${tk}, ${ex}, en euros), qui suit le ${i}. Portefeuille : performance pondérée dans le temps, en euros, après frais.`,
      historyNote: (d) => `L'historique commence le ${d} : il est plus court que la période choisie.`,
      summary: (period, s, e, p, b) => `${period}, du ${s} au ${e} : portefeuille ${p}, indice ${b}.`,
      tableCaption: "Niveaux en base 100",
      date: "Date",
      riverTitle: "Mois par mois",
      riverNote: (i) => `Chaque pierre est un mois civil : la performance du portefeuille ce mois-là, et celle du ${i} en dessous. Le premier mois commence au lancement.`,
      monthLabel: (m, partial) => (partial ? `${m} (en cours)` : m)
    },
    allocation: {
      file: "repartition.stockage",
      title: "répartition",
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
      stamp: "100 % ✓ VÉRIFIÉ",
      subtotals: "Dont",
      thanks: "Merci · Pas un conseil en investissement",
      note: "Évolution depuis l'achat : cours comparé au prix d'achat moyen, dans la devise de cotation de la ligne, hors effet de change. Dividendes : nets de retenue à la source, en pourcentage du prix d'achat moyen, versés ou à recevoir.",
      dividend: (p, paid, d) => `Dividende ${p} net · ${paid ? "versé le" : "à recevoir le"} ${d}`
    },
    closed: {
      file: "termines.talons",
      title: "investissements terminés",
      intro: "Les lignes achetées puis entièrement vendues : les pertes comme les gains.",
      count: "Terminées",
      winners: "Gagnantes",
      losers: "Perdantes",
      bought: "Achat",
      sold: "Vente",
      held: "Détention",
      duration: (d) => {
        if (d < 62) return `${d} jour${d === 1 ? "" : "s"}`;
        const m = Math.round(d / 30.44);
        if (m < 24) return `${m} mois`;
        const y = Math.floor(m / 12);
        const r = m % 12;
        return `${y} ans${r ? ` et ${r} mois` : ""}`;
      },
      inCurrency: (c) => `en ${c}`,
      whyBuy: "Pourquoi je l'ai achetée",
      whySell: "Pourquoi je l'ai vendue",
      dividend: "Dividende",
      dividendText: (p, paid, d) => `${p} net, ${paid ? "versé le" : "à recevoir le"} ${d}`,
      pending: "Raisons bientôt en ligne",
      stamp: "VENDU",
      empty: "Aucune ligne entièrement vendue pour l'instant.",
      note: "Résultat : ventes nettes de frais moins coût d'achat frais compris, divisé par le coût d'achat, dans la devise de cotation de la ligne, hors effet de change. Les dividendes sont indiqués à part, nets de retenue à la source, en pourcentage du prix d'achat. Une vente partielle reste dans les positions."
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
      mail: "E-mail",
      copied: "Adresse copiée",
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
  { id: "closed", ink: "blue" },
  { id: "method", ink: "pink" }
];
