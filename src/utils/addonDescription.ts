import type { AddonInfo, AddonRelease } from "../types";

export function getZoteroLocale(): string | undefined {
  if (typeof Zotero !== "undefined" && typeof Zotero.locale === "string") {
    return Zotero.locale;
  }
  return undefined;
}

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function resolveAddonDescription(
  addonInfo: Pick<AddonInfo, "aiSummary" | "description">,
  releaseInfo?: Pick<AddonRelease, "description"> | null,
  locale: string | undefined = getZoteroLocale(),
  localDescription?: string | null,
): string {
  const isZh = locale?.toLowerCase().startsWith("zh") ?? false;
  const zh = normalizeText(addonInfo.aiSummary?.zh);
  const en = normalizeText(addonInfo.aiSummary?.en);
  const fallback =
    normalizeText(localDescription) ||
    normalizeText(releaseInfo?.description) ||
    normalizeText(addonInfo.description);

  if (isZh) {
    return zh || fallback || en;
  }
  return en || fallback || zh;
}
