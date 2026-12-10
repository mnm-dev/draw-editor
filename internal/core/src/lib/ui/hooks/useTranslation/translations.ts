import { LANGUAGES } from "@draw-editor/editor";
import { DEFAULT_TRANSLATION } from "./defaultTranslation";
import { TLUiTranslationKey } from "./TLUiTranslationKey";
import ar from "../../assets/translations/ar.json";
import de from "../../assets/translations/de.json";
import fr from "../../assets/translations/fr.json";

const LOCAL_TRANSLATIONS = { ar, de, fr } as const;

// The default language (english) must have a value for every message.
// Other languages may have missing messages. If the application finds
// a missing message for the current language, it will use the english
// translation instead.

/* ----------------- (do not change) ---------------- */

/** @public */
export const RTL_LANGUAGES = new Set(["ar", "fa", "he", "ur", "ku"]);

/** @public */
export interface TLUiTranslation {
  readonly locale: string;
  readonly label: string;
  readonly messages: Record<TLUiTranslationKey, string>;
  readonly dir: "rtl" | "ltr";
}

const EN_TRANSLATION: TLUiTranslation = {
  locale: "en",
  label: "English",
  messages: DEFAULT_TRANSLATION as TLUiTranslation["messages"],
  dir: "ltr",
};

type ExtraLocale = {
  label: string;
  dir: "rtl" | "ltr";
  messages: Partial<Record<TLUiTranslationKey, string>>;
};

const extraLocales = new Map<string, ExtraLocale>();

/** @public */
export function registerLocale(
  locale: string,
  translation: {
    label: string;
    dir?: "rtl" | "ltr";
    messages: Partial<Record<TLUiTranslationKey, string>>;
  },
) {
  extraLocales.set(locale, {
    label: translation.label,
    dir: translation.dir ?? (RTL_LANGUAGES.has(locale) ? "rtl" : "ltr"),
    messages: translation.messages,
  });
}

/** @internal */
export function getAvailableLocales(): { locale: string; label: string }[] {
  const bundled = LANGUAGES.map(({ locale, label }) => ({ locale, label }));
  const extras = [...extraLocales.entries()]
    .filter(([locale]) => !LANGUAGES.some((language) => language.locale === locale))
    .map(([locale, translation]) => ({ locale, label: translation.label }));
  return [...bundled, ...extras];
}

/** @internal */
export async function fetchTranslation(
  locale: TLUiTranslation["locale"],
): Promise<TLUiTranslation> {
  if (locale === "en") return EN_TRANSLATION;

  const extra = extraLocales.get(locale);
  if (extra) {
    return {
      locale,
      label: extra.label,
      dir: extra.dir,
      messages: { ...EN_TRANSLATION.messages, ...extra.messages },
    };
  }

  const language = LANGUAGES.find((t) => t.locale === locale);
  const messages =
    locale === "ar" || locale === "de" || locale === "fr"
      ? LOCAL_TRANSLATIONS[locale]
      : undefined;
  if (!language || !messages) {
    console.warn(`No translation found for locale ${locale}`);
    return EN_TRANSLATION;
  }
  return {
    locale,
    label: language.label,
    dir: RTL_LANGUAGES.has(language.locale) ? "rtl" : "ltr",
    messages: { ...EN_TRANSLATION.messages, ...messages },
  };
}