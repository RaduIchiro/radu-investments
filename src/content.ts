/**
 * All editable text of the site lives in this file (English and French).
 * Figures live in src/data/portfolio.json.
 */
import type { Region, Sector, StatementKind, ThesisPart, TypeBucket, AssetType } from "./data/types";

export type Lang = "en" | "fr";
export type Theme = "dark" | "light";

export interface Settings {
  name1: string;
  name2: string;
  initials: string;
  /** Link back to the main portfolio site */
  portfolioUrl: string;
  defaultLang: Lang;
  defaultTheme: Theme;
}

export const SETTINGS: Settings = {
  name1: "Radu Ichiro",
  name2: "Serban Nakamura",
  initials: "RN",
  portfolioUrl: "https://radu-portfolio-dusky.vercel.app",
  defaultLang: "en",
  defaultTheme: "dark"
};

export type SectionId = "performance" | "allocation" | "positions" | "method";
export type PeriodId = "1m" | "3m" | "all";

export interface Copy {
  nav: { id: SectionId; label: string }[];
  langButton: string;
  langLabel: string;
  themeToDark: string;
  themeToLight: string;
  menu: string;
  backToPortfolio: string;
  sampleBanner: string;
  hero: {
    eyebrow: string;
    title: string;
    lede: string;
    keyLabel: string;
    keyNote: string;
    benchLabel: string;
    diffLabel: string;
    updated: string;
    since: string;
  };
  performance: {
    kicker: string;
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
    kicker: string;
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
    kicker: string;
    title: string;
    intro: string;
    ticker: string;
    name: string;
    type: string;
    weight: string;
    performance: string;
    types: Record<AssetType, string>;
    open: string;
    close: string;
    pending: string;
    parts: Record<ThesisPart, string>;
    kinds: Record<StatementKind, string>;
    note: string;
    scrollHint: string;
  };
  method: {
    kicker: string;
    title: string;
    items: { title: string; text: string }[];
  };
  footer: {
    disclaimer: string;
    source: (source: string, date: string, benchmark: string) => string;
    back: string;
    sample: string;
  };
}

export const COPY: Record<Lang, Copy> = {
  en: {
    nav: [
      { id: "performance", label: "Performance" },
      { id: "allocation", label: "Allocation" },
      { id: "positions", label: "Positions" },
      { id: "method", label: "Method" }
    ],
    langButton: "FR",
    langLabel: "Français",
    themeToDark: "Night",
    themeToLight: "Day",
    menu: "Menu",
    backToPortfolio: "Portfolio",
    sampleBanner: "SAMPLE — illustrative figures, not the real account",
    hero: {
      eyebrow: "◆  INTERACTIVE BROKERS  ·  REPORT  ◆",
      title: "Long-term portfolio",
      lede: "A 5 to 10-year horizon, regular monthly contributions, a diversified ETF core, and a smaller sleeve of growth companies.",
      keyLabel: "Since inception",
      keyNote: "Time-weighted return: monthly contributions are not counted as gains.",
      benchLabel: "MSCI World, same period",
      diffLabel: "Difference",
      updated: "Last updated",
      since: "since"
    },
    performance: {
      kicker: "I · PERFORMANCE",
      title: "Performance over time",
      intro: "Portfolio and MSCI World, both rebased to 100 at the start of the period.",
      periods: { "1m": "1 month", "3m": "3 months", all: "Since inception" },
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
      kicker: "II · ALLOCATION",
      title: "Allocation",
      intro: "Share of the portfolio, in percent.",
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
      kicker: "III · POSITIONS",
      title: "Positions",
      intro: "Every line, its weight and its change since purchase. Open a line to read the thesis.",
      ticker: "Ticker",
      name: "Name",
      type: "Type",
      weight: "Weight",
      performance: "Since purchase",
      types: { etf: "ETF", stock: "Stock", moneyMarket: "Money market", cash: "Cash" },
      open: "Show thesis",
      close: "Hide thesis",
      pending: "Thesis coming soon",
      parts: { why: "Why I own it", risk: "Risks", sell: "When I would sell" },
      kinds: { fact: "Fact", calculation: "Calculation", opinion: "Opinion", rule: "Rule" },
      note: "Change since purchase: price against average purchase price, in the line's trading currency, before currency effects.",
      scrollHint: "Scroll sideways to see every column."
    },
    method: {
      kicker: "IV · METHOD",
      title: "Method",
      items: [
        { title: "Limit orders only", text: "Every order sets its maximum price in advance. No market orders." },
        { title: "Monthly contributions", text: "A fixed amount every month, invested on a set date, whatever the market is doing." },
        { title: "Quarterly review", text: "Targets, lines and rules only change at the quarterly review, and every change is written down first." },
        { title: "Diversification first", text: "A world index at the core, caps on every line, and a reserve kept for falling markets." }
      ]
    },
    footer: {
      disclaimer: "This is not investment advice.",
      source: (s, d, b) => `Data: ${s}, updated ${d}. Benchmark: ${b}.`,
      back: "Back to my portfolio",
      sample: "Sample data"
    }
  },
  fr: {
    nav: [
      { id: "performance", label: "Performance" },
      { id: "allocation", label: "Répartition" },
      { id: "positions", label: "Positions" },
      { id: "method", label: "Méthode" }
    ],
    langButton: "EN",
    langLabel: "English",
    themeToDark: "Nuit",
    themeToLight: "Jour",
    menu: "Menu",
    backToPortfolio: "Portfolio",
    sampleBanner: "EXEMPLE — chiffres d'illustration, pas le vrai compte",
    hero: {
      eyebrow: "◆  INTERACTIVE BROKERS  ·  RAPPORT  ◆",
      title: "Portefeuille long terme",
      lede: "Un horizon de 5 à 10 ans, des versements mensuels réguliers, un socle d'ETF diversifiés et une part plus petite de valeurs de croissance.",
      keyLabel: "Depuis le début",
      keyNote: "Performance pondérée dans le temps : les versements mensuels ne comptent pas comme des gains.",
      benchLabel: "MSCI World, même période",
      diffLabel: "Écart",
      updated: "Dernière mise à jour",
      since: "depuis le"
    },
    performance: {
      kicker: "I · PERFORMANCE",
      title: "Performance dans le temps",
      intro: "Le portefeuille et le MSCI World, tous deux ramenés à 100 au début de la période.",
      periods: { "1m": "1 mois", "3m": "3 mois", all: "Depuis le début" },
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
      kicker: "II · RÉPARTITION",
      title: "Répartition",
      intro: "Part du portefeuille, en pourcentage.",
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
      kicker: "III · POSITIONS",
      title: "Positions",
      intro: "Chaque ligne, son poids et son évolution depuis l'achat. Ouvrez une ligne pour lire sa thèse.",
      ticker: "Ticker",
      name: "Nom",
      type: "Type",
      weight: "Poids",
      performance: "Depuis l'achat",
      types: { etf: "ETF", stock: "Action", moneyMarket: "Monétaire", cash: "Liquidités" },
      open: "Voir la thèse",
      close: "Masquer la thèse",
      pending: "Thèse à venir",
      parts: { why: "Pourquoi je la détiens", risk: "Risques", sell: "Quand je vendrais" },
      kinds: { fact: "Fait", calculation: "Calcul", opinion: "Opinion", rule: "Règle" },
      note: "Évolution depuis l'achat : cours comparé au prix d'achat moyen, dans la devise de cotation de la ligne, hors effet de change.",
      scrollHint: "Faites défiler sur le côté pour voir toutes les colonnes."
    },
    method: {
      kicker: "IV · MÉTHODE",
      title: "Méthode",
      items: [
        { title: "Ordres à cours limité seulement", text: "Chaque ordre fixe à l'avance son prix maximum. Jamais d'ordre au marché." },
        { title: "Versements mensuels", text: "Un montant fixe chaque mois, investi à date fixe, quel que soit le marché." },
        { title: "Revue trimestrielle", text: "Les cibles, les lignes et les règles ne changent qu'à la revue trimestrielle, et chaque changement est d'abord écrit." },
        { title: "La diversification avant tout", text: "Un indice mondial au cœur, un plafond pour chaque ligne et une réserve gardée pour les marchés en baisse." }
      ]
    },
    footer: {
      disclaimer: "Ceci n'est pas un conseil en investissement.",
      source: (s, d, b) => `Données : ${s}, mises à jour le ${d}. Indice de comparaison : ${b}.`,
      back: "Retour à mon portfolio",
      sample: "Données d'exemple"
    }
  }
};
