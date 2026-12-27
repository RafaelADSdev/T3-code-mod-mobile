import { useAppearancePreferences } from "../settings/appearance/AppearancePreferencesProvider";
import { useMemo } from "react";

import { resolveHighlightLanguage } from "../../lib/highlightLanguage";
import { highlightCode, type HighlightedLines, type HighlightScheme } from "../../lib/highlights";

export function useMarkdownCodeHighlight(input: {
  readonly code: string;
  readonly enabled: boolean;
  readonly language: string | null | undefined;
  readonly theme: HighlightScheme;
}): HighlightedLines | null {
  const { themeId } = useAppearancePreferences();
  const { code, enabled, theme } = input;
  const language = input.language?.trim();
  return useMemo(
    () =>
      enabled && language
        ? highlightCode(code, resolveHighlightLanguage({ language }), theme, themeId)
        : null,
    [code, enabled, language, theme, themeId],
  );
}
