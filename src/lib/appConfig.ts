export const themes = {
  "paper-light": "Paper Light",
  "terminal-dark": "Terminal Dark",
  "tactile-pop": "Tactile Pop",
  "editorial-warm": "Editorial Warm",
  "midnight-indigo": "Midnight Indigo",
} as const;

export type Theme = keyof typeof themes;

export const APP_CONFIG = {
  APP_ID: "94",
  APP_SLUG: "deepcards",
  APP_NAME: "365 Deep Question Cards",
  APP_SHORT_NAME: "DeepCards",
  APP_TAGLINE: "Swipe through 365 curated conversation starters across Fun, Deep, Future, and Travel decks offline.",
  CATEGORY: "lifestyle",
  DEFAULT_THEME: "editorial-warm" as Theme,
};
