import type { CustomEmbedDefinition } from "@draw-editor/core";
import { icons } from "../assets/icons";

export const KAHOOT_EMBED_TYPE = "kahoot";
export const KAHOOT_BACKGROUND = "#46178f";
export const KAHOOT_HOST_URL = "https://create.kahoot.it/";

const KAHOOT_HOSTNAME = "kahoot.it";
const KAHOOT_PIN_RE = /^\d{4,10}$/;
const KAHOOT_CHALLENGE_PATH_RE = /^\/(?:solo|challenge)\/(\d{4,12})\/?$/;

export type KahootLink =
  | {
      kind: "join";
      /** Canonical Kahoot URL stored on the embed shape. */
      url: string;
      /** URL loaded inside the iframe. */
      embedUrl: string;
      pin: string;
    }
  | {
      kind: "challenge";
      /** Canonical Kahoot URL stored on the embed shape. */
      url: string;
      /** URL loaded inside the iframe. */
      embedUrl: string;
      challengeId: string;
    };

function isKahootHostname(hostname: string) {
  return hostname.toLowerCase().replace(/^www\./, "") === KAHOOT_HOSTNAME;
}

function createPinLink(pin: string): KahootLink {
  const url = `https://${KAHOOT_HOSTNAME}/?pin=${pin}`;
  return { kind: "join", url, embedUrl: url, pin };
}

/**
 * Parse a Kahoot join/challenge URL. Supports join links with a `pin` query
 * parameter (e.g. `https://kahoot.it/?pin=544589&refer_method=link`) and
 * self-paced `/challenge/...` or `/solo/...` links.
 */
export function parseKahootUrl(input: string): KahootLink | undefined {
  let value = input.trim();
  if (!value) return;

  if (!/^[a-z][a-z\d+.-]*:\/\//i.test(value)) {
    value = `https://${value}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return;
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return;
  if (!isKahootHostname(parsed.hostname)) return;

  const pin = parsed.searchParams.get("pin")?.trim();
  if (pin && KAHOOT_PIN_RE.test(pin)) {
    return createPinLink(pin);
  }

  const pathMatch = parsed.pathname.match(KAHOOT_CHALLENGE_PATH_RE);
  if (pathMatch) {
    const normalized = new URL(parsed.href);
    normalized.protocol = "https:";
    normalized.hostname = KAHOOT_HOSTNAME;
    normalized.username = "";
    normalized.password = "";
    normalized.port = "";
    const url = normalized.href;
    return {
      kind: "challenge",
      url,
      embedUrl: url,
      challengeId: pathMatch[1],
    };
  }

  return;
}

/**
 * Parse either a Kahoot URL or a bare game PIN typed into the insertion UI.
 */
export function parseKahootInput(input: string): KahootLink | undefined {
  const value = input.trim();
  if (!value) return;

  if (/^\d+$/.test(value)) {
    return KAHOOT_PIN_RE.test(value) ? createPinLink(value) : undefined;
  }

  return parseKahootUrl(value);
}

export const KAHOOT_EMBED_DEFINITION: CustomEmbedDefinition = {
  type: KAHOOT_EMBED_TYPE,
  title: "Kahoot!",
  icon: icons["kahoot-brand"],
  hostnames: [KAHOOT_HOSTNAME],
  width: 720,
  height: 500,
  minWidth: 260,
  minHeight: 180,
  doesResize: true,
  embedOnPaste: true,
  backgroundColor: KAHOOT_BACKGROUND,
  instructionLink: "https://kahoot.it/",
  overridePermissions: {
    "allow-presentation": true,
  },
  toEmbedUrl: (url) => parseKahootUrl(url)?.embedUrl,
  fromEmbedUrl: (url) => parseKahootUrl(url)?.url,
};
