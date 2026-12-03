import type { CodeHighlightAdapter } from "@mantine/code-highlight";
import { transformerNotationErrorLevel } from "@shikijs/transformers";
import type { HighlighterCore } from "shiki";
import { transformerErrorMessage } from "./shikiTransformer";

async function createShikiHighlighter() {
  const { createHighlighterCore, createJavaScriptRegexEngine } = await import(
    "shiki"
  );
  return createHighlighterCore({
    langs: [import("@shikijs/langs-precompiled/ruby")],
    themes: [import("@shikijs/themes/github-light")],
    engine: createJavaScriptRegexEngine(),
  });
}

export const shikiAdapter: CodeHighlightAdapter = {
  loadContext: createShikiHighlighter,
  getHighlighter: (ctx: HighlighterCore | undefined) => {
    if (!ctx) {
      return ({ code }) => ({ isHighlighted: false, highlightedCode: code });
    }
    return ({ code, language, colorScheme }) => ({
      isHighlighted: true,
      highlightedCode: ctx.codeToHtml(code, {
        lang: language ?? "",
        theme: colorScheme,
        mergeWhitespaces: false,
        transformers: [
          transformerNotationErrorLevel(),
          transformerErrorMessage(),
        ],
      }),
    });
  },
};
