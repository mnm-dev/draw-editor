import type { CSSProperties } from "react";
import type { CustomEmbedDefinition } from "@draw-editor/core";
import {
  KAHOOT_EMBED_DEFINITION,
  KAHOOT_HOST_URL,
  parseKahootInput,
  parseKahootUrl,
  type KahootLink,
} from "./kahoot";

/**
 * Everything the activity card needs to render for a stored embed URL.
 * Activity-specific details (PIN, join code, hint, host link) live here so
 * `ActivityCard` can stay generic.
 */
export interface ActivityInfo {
  /** Canonical URL stored on the embed shape. */
  url: string;
  /** URL loaded inside the iframe when the activity supports embedding. */
  embedUrl: string;
  /** Small kicker shown above the big value (e.g. "JOIN THE GAME"). */
  eyebrow?: string;
  /** Big value shown on the card (e.g. a game PIN or join code). */
  value?: string;
  /** Supporting line under the value. */
  hint?: string;
  /** Link to the teacher dashboard for this activity. */
  hostUrl?: string;
  /** Override the default "Open in <wordmark> ↗" label. */
  ctaLabel?: string;
}

export interface ActivityLinkEditConfig {
  /** Initial value shown in the update dialog. */
  initialValue: (info: ActivityInfo) => string;
  /** Label of the overlay button that opens the update dialog. */
  buttonLabel: (info: ActivityInfo) => string;
  modalTitle: (info: ActivityInfo) => string;
  modalDescription: (info: ActivityInfo) => string;
  inputLabel: string;
  inputPlaceholder: (info: ActivityInfo) => string;
  errorMessage: string;
  /** Parse either a bare code or a full link into updated activity info. */
  parseInput: (input: string) => ActivityInfo | undefined;
}

export interface ActivityCardTheme {
  /** CSS background for the card (solid color or gradient). */
  background: string;
  /** Text color on the card. */
  foreground: string;
  /** Brand wordmark shown on the card and in button labels. */
  wordmark: string;
  /** Extra styling for the wordmark (weight, spacing, italics...). */
  wordmarkStyle?: CSSProperties;
  /** Short label shown when the card has no big value. */
  tagline: string;
  /** Optional built-in logo component to render instead of a text wordmark. */
  brandLogo?: "kahoot";
}

export interface ActivityLinkEntry {
  definition: CustomEmbedDefinition;
  theme: ActivityCardTheme;
  /** Parse a stored URL into card info. */
  parseUrl: (url: string) => ActivityInfo | undefined;
  /** Optional: allow updating the activity code/link in place. */
  edit?: ActivityLinkEditConfig;
  /**
   * Whether the editor may load the activity inside the slide. Activities
   * that block iframing still work as cards with an "Open" button.
   * Defaults to true.
   */
  canEmbed?: boolean;
}

function toDataUrl(svg: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function makeBadgeIcon(letter: string, background: string) {
  return toDataUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">` +
      `<rect width="64" height="64" rx="14" fill="${background}"/>` +
      `<text x="32" y="44" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="800" fill="#ffffff">${letter}</text>` +
      `</svg>`,
  );
}

function parseUrl(input: string): URL | undefined {
  let value = input.trim();
  if (!value) return;
  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(value)) {
    value = `https://${value}`;
  }
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return;
    return url;
  } catch {
    return;
  }
}

function hostnameOf(url: URL) {
  return url.hostname.toLowerCase().replace(/^www\./, "");
}

function isHostOf(url: URL, domain: string) {
  const hostname = hostnameOf(url);
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

// ---------------------------------------------------------------------------
// Kahoot
// ---------------------------------------------------------------------------

function kahootLinkToInfo(link: KahootLink): ActivityInfo {
  if (link.kind === "join") {
    return {
      url: link.url,
      embedUrl: link.embedUrl,
      eyebrow: "JOIN THE GAME",
      value: link.pin,
      hint: "At kahoot.it or in the Kahoot! app",
      hostUrl: KAHOOT_HOST_URL,
    };
  }

  return {
    url: link.url,
    embedUrl: link.embedUrl,
    eyebrow: "SELF-PACED CHALLENGE",
    hint: "Open the challenge and play at your own pace.",
    hostUrl: KAHOOT_HOST_URL,
  };
}

function parseKahootUrlToInfo(input: string) {
  const link = parseKahootUrl(input);
  return link ? kahootLinkToInfo(link) : undefined;
}

const kahootActivity: ActivityLinkEntry = {
  definition: KAHOOT_EMBED_DEFINITION,
  theme: {
    background:
      "linear-gradient(135deg, #350d6d 0%, #46178f 48%, #5b21b6 100%)",
    foreground: "#ffffff",
    wordmark: "Kahoot!",
    brandLogo: "kahoot",
    tagline: "Game",
  },
  parseUrl: parseKahootUrlToInfo,
  canEmbed: true,
  edit: {
    initialValue: (info) => info.value ?? info.url,
    buttonLabel: (info) => (info.value ? "Change PIN" : "Edit link"),
    modalTitle: (info) =>
      info.value ? "Update game PIN" : "Update Kahoot link",
    modalDescription: (info) =>
      info.value
        ? "Enter a new PIN or paste a Kahoot join / challenge link. The embed stays in place and updates for everyone."
        : "Paste a new Kahoot challenge link. The embed stays in place and updates for everyone.",
    inputLabel: "Kahoot link or game PIN",
    inputPlaceholder: (info) =>
      info.value ? "Game PIN or link" : "https://kahoot.it/challenge/...",
    errorMessage: "Enter a valid Kahoot join link or game PIN.",
    parseInput: (input) => {
      const link = parseKahootInput(input);
      return link ? kahootLinkToInfo(link) : undefined;
    },
  },
};

// ---------------------------------------------------------------------------
// Blooket
// ---------------------------------------------------------------------------

const BLOOKET_HOST = "blooket.com";
const BLOOKET_CODE_RE = /^\d{5,10}$/;
const BLOOKET_PLAY_BASE = "https://play.blooket.com/play";
const BLOOKET_HOST_URL = "https://dashboard.blooket.com/";

function parseBlooketCode(code: string): ActivityInfo | undefined {
  if (!BLOOKET_CODE_RE.test(code)) return;
  const url = `${BLOOKET_PLAY_BASE}?id=${code}`;
  return {
    url,
    embedUrl: url,
    eyebrow: "GAME ID",
    value: code,
    hint: "At play.blooket.com or in the Blooket app",
    hostUrl: BLOOKET_HOST_URL,
  };
}

function parseBlooketUrl(input: string): ActivityInfo | undefined {
  const parsed = parseUrl(input);
  if (!parsed || !isHostOf(parsed, BLOOKET_HOST)) return;

  const queryCode =
    parsed.searchParams.get("gameID") ??
    parsed.searchParams.get("gameId") ??
    parsed.searchParams.get("id");
  const pathMatch = parsed.pathname.match(/^\/(?:play|join)\/(\d{5,10})\/?$/);
  const code =
    queryCode && BLOOKET_CODE_RE.test(queryCode) ? queryCode : pathMatch?.[1];

  if (code) return parseBlooketCode(code);

  return {
    url: parsed.href,
    embedUrl: parsed.href,
    eyebrow: "BLOOKET",
    hint: "Open this game on Blooket.",
    hostUrl: BLOOKET_HOST_URL,
  };
}

const BLOOKET_DEFINITION: CustomEmbedDefinition = {
  type: "blooket",
  title: "Blooket",
  icon: makeBadgeIcon("B", "#2563eb"),
  hostnames: [BLOOKET_HOST],
  width: 720,
  height: 500,
  minWidth: 260,
  minHeight: 180,
  doesResize: true,
  embedOnPaste: true,
  backgroundColor: "#172554",
  instructionLink: "https://play.blooket.com/",
  overridePermissions: {
    "allow-presentation": true,
  },
  toEmbedUrl: (url) => parseBlooketUrl(url)?.embedUrl,
  fromEmbedUrl: (url) => parseBlooketUrl(url)?.url,
};

const blooketActivity: ActivityLinkEntry = {
  definition: BLOOKET_DEFINITION,
  theme: {
    background:
      "linear-gradient(135deg, #172554 0%, #1d4ed8 55%, #06b6d4 100%)",
    foreground: "#ffffff",
    wordmark: "blooket",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.04em" },
    tagline: "Game",
  },
  parseUrl: parseBlooketUrl,
  canEmbed: false,
  edit: {
    initialValue: (info) => info.value ?? info.url,
    buttonLabel: () => "Change code",
    modalTitle: () => "Update game code",
    modalDescription: () =>
      "Enter a new Blooket game ID or paste a join link. The card stays in place and updates for everyone.",
    inputLabel: "Blooket game ID or link",
    inputPlaceholder: () => "Game ID or link",
    errorMessage: "Enter a valid Blooket game ID or link.",
    parseInput: (input) => {
      const value = input.trim();
      if (/^\d+$/.test(value)) return parseBlooketCode(value);
      return parseBlooketUrl(value);
    },
  },
};

// ---------------------------------------------------------------------------
// Quizizz
// ---------------------------------------------------------------------------

const QUIZIZZ_HOST = "quizizz.com";
const QUIZIZZ_CODE_RE = /^\d{4,10}$/;
const QUIZIZZ_JOIN_BASE = "https://quizizz.com/join";
const QUIZIZZ_HOST_URL = "https://quizizz.com/admin";

function parseQuizizzCode(code: string): ActivityInfo | undefined {
  if (!QUIZIZZ_CODE_RE.test(code)) return;
  const url = `${QUIZIZZ_JOIN_BASE}?gc=${code}`;
  return {
    url,
    embedUrl: url,
    eyebrow: "JOIN CODE",
    value: code,
    hint: "At quizizz.com/join or in the Quizizz app",
    hostUrl: QUIZIZZ_HOST_URL,
  };
}

function parseQuizizzUrl(input: string): ActivityInfo | undefined {
  const parsed = parseUrl(input);
  if (!parsed || !isHostOf(parsed, QUIZIZZ_HOST)) return;

  const code =
    parsed.searchParams.get("gc") ?? parsed.searchParams.get("code") ?? "";
  if (code && QUIZIZZ_CODE_RE.test(code)) return parseQuizizzCode(code);

  return {
    url: parsed.href,
    embedUrl: parsed.href,
    eyebrow: "QUIZIZZ",
    hint: "Open this quiz on Quizizz.",
    hostUrl: QUIZIZZ_HOST_URL,
  };
}

const QUIZIZZ_DEFINITION: CustomEmbedDefinition = {
  type: "quizizz",
  title: "Quizizz",
  icon: makeBadgeIcon("Q", "#7c3aed"),
  hostnames: [QUIZIZZ_HOST],
  width: 720,
  height: 500,
  minWidth: 260,
  minHeight: 180,
  doesResize: true,
  embedOnPaste: true,
  backgroundColor: "#3b0764",
  instructionLink: "https://quizizz.com/join",
  overridePermissions: {
    "allow-presentation": true,
  },
  toEmbedUrl: (url) => parseQuizizzUrl(url)?.embedUrl,
  fromEmbedUrl: (url) => parseQuizizzUrl(url)?.url,
};

const quizizzActivity: ActivityLinkEntry = {
  definition: QUIZIZZ_DEFINITION,
  theme: {
    background:
      "linear-gradient(135deg, #3b0764 0%, #6d28d9 55%, #a855f7 100%)",
    foreground: "#ffffff",
    wordmark: "Quizizz",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.04em" },
    tagline: "Quiz game",
  },
  parseUrl: parseQuizizzUrl,
  canEmbed: false,
  edit: {
    initialValue: (info) => info.value ?? info.url,
    buttonLabel: () => "Change code",
    modalTitle: () => "Update join code",
    modalDescription: () =>
      "Enter a new Quizizz join code or paste a join link. The card stays in place and updates for everyone.",
    inputLabel: "Quizizz join code or link",
    inputPlaceholder: () => "Join code or link",
    errorMessage: "Enter a valid Quizizz join code or link.",
    parseInput: (input) => {
      const value = input.trim();
      if (/^\d+$/.test(value)) return parseQuizizzCode(value);
      return parseQuizizzUrl(value);
    },
  },
};

// ---------------------------------------------------------------------------
// Wordwall
// ---------------------------------------------------------------------------

const WORDWALL_HOST = "wordwall.net";
const WORDWALL_HOST_URL = "https://wordwall.net/";

function parseWordwallUrl(input: string): ActivityInfo | undefined {
  const parsed = parseUrl(input);
  if (!parsed || !isHostOf(parsed, WORDWALL_HOST)) return;

  return {
    url: parsed.href,
    embedUrl: parsed.href,
    eyebrow: "WORDWALL",
    hint: "Open the activity to play.",
    hostUrl: WORDWALL_HOST_URL,
  };
}

const WORDWALL_DEFINITION: CustomEmbedDefinition = {
  type: "wordwall",
  title: "Wordwall",
  icon: makeBadgeIcon("W", "#0369a1"),
  hostnames: [WORDWALL_HOST],
  width: 720,
  height: 500,
  minWidth: 260,
  minHeight: 180,
  doesResize: true,
  embedOnPaste: true,
  backgroundColor: "#0c4a6e",
  instructionLink: "https://wordwall.net/",
  overridePermissions: {
    "allow-presentation": true,
  },
  toEmbedUrl: (url) => parseWordwallUrl(url)?.embedUrl,
  fromEmbedUrl: (url) => parseWordwallUrl(url)?.url,
};

const wordwallActivity: ActivityLinkEntry = {
  definition: WORDWALL_DEFINITION,
  theme: {
    background:
      "linear-gradient(135deg, #0c4a6e 0%, #0369a1 55%, #38bdf8 100%)",
    foreground: "#ffffff",
    wordmark: "Wordwall",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.03em" },
    tagline: "Activity",
  },
  parseUrl: parseWordwallUrl,
  canEmbed: false,
  edit: {
    initialValue: (info) => info.url,
    buttonLabel: () => "Edit link",
    modalTitle: () => "Update activity link",
    modalDescription: () =>
      "Paste a new Wordwall activity link. The card stays in place and updates for everyone.",
    inputLabel: "Wordwall link",
    inputPlaceholder: () => "https://wordwall.net/resource/...",
    errorMessage: "Enter a valid Wordwall link.",
    parseInput: parseWordwallUrl,
  },
};

/**
 * Data-driven registry of classroom activity cards. Add a new entry here to
 * get a branded card, safe click-to-load behavior, student-facing open
 * button, PDF placeholder and (optionally) an in-place code editor.
 */
export const ACTIVITY_LINK_ENTRIES: readonly ActivityLinkEntry[] = [
  kahootActivity,
  blooketActivity,
  quizizzActivity,
  wordwallActivity,
];

export const ACTIVITY_LINK_DEFINITIONS: readonly CustomEmbedDefinition[] =
  ACTIVITY_LINK_ENTRIES.map((entry) => entry.definition);

const ACTIVITY_LINK_BY_TYPE = new Map(
  ACTIVITY_LINK_ENTRIES.map((entry) => [entry.definition.type, entry]),
);

export function getActivityLink(type: string | undefined) {
  return type ? ACTIVITY_LINK_BY_TYPE.get(type) : undefined;
}

// ---------------------------------------------------------------------------
// Curated default embeds
// ---------------------------------------------------------------------------

/**
 * Only these tldraw default embeds are exposed to teachers. Everything else
 * (Figma, Canva, CodeSandbox, Replit, Felt, Observable, GitHub Gist, ...) is
 * hidden from the embed picker.
 */
export const CURATED_EMBED_TYPES = [
  "youtube",
  "scratch",
  "desmos",
  "google_slides",
  "google_maps",
  "google_calendar",
  "spotify",
] as const;

const CURATED_EMBED_THEMES: Record<
  (typeof CURATED_EMBED_TYPES)[number],
  ActivityCardTheme
> = {
  youtube: {
    background:
      "linear-gradient(135deg, #1f1f1f 0%, #3f0d0d 55%, #b91c1c 100%)",
    foreground: "#ffffff",
    wordmark: "YouTube",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.04em" },
    tagline: "Video",
  },
  scratch: {
    background:
      "linear-gradient(135deg, #c2410c 0%, #f97316 55%, #fbbf24 100%)",
    foreground: "#ffffff",
    wordmark: "Scratch",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.03em" },
    tagline: "Code & play",
  },
  desmos: {
    background:
      "linear-gradient(135deg, #14532d 0%, #15803d 55%, #22c55e 100%)",
    foreground: "#ffffff",
    wordmark: "desmos",
    wordmarkStyle: {
      fontWeight: 900,
      fontStyle: "italic",
      letterSpacing: "-0.05em",
    },
    tagline: "Graphing calculator",
  },
  google_slides: {
    background:
      "linear-gradient(135deg, #b45309 0%, #f59e0b 55%, #fde047 100%)",
    foreground: "#1f2937",
    wordmark: "Google Slides",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.03em" },
    tagline: "Presentation",
  },
  google_maps: {
    background:
      "linear-gradient(135deg, #065f46 0%, #059669 55%, #34d399 100%)",
    foreground: "#ffffff",
    wordmark: "Google Maps",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.03em" },
    tagline: "Map",
  },
  google_calendar: {
    background:
      "linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #60a5fa 100%)",
    foreground: "#ffffff",
    wordmark: "Google Calendar",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.03em" },
    tagline: "Calendar",
  },
  spotify: {
    background:
      "linear-gradient(135deg, #052e16 0%, #166534 55%, #22c55e 100%)",
    foreground: "#ffffff",
    wordmark: "Spotify",
    wordmarkStyle: { fontWeight: 900, letterSpacing: "-0.03em" },
    tagline: "Music",
  },
};

export function getActivityTheme(
  type: string | undefined,
): ActivityCardTheme | undefined {
  if (!type) return;
  const activity = getActivityLink(type);
  if (activity) return activity.theme;
  return CURATED_EMBED_THEMES[type as (typeof CURATED_EMBED_TYPES)[number]];
}

export const FALLBACK_ACTIVITY_THEME: ActivityCardTheme = {
  background: "linear-gradient(135deg, #1e293b 0%, #334155 55%, #475569 100%)",
  foreground: "#ffffff",
  wordmark: "Link",
  tagline: "Shared link",
};
