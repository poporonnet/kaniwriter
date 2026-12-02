import {
  type CodeHighlightAdapter,
  createShikiAdapter,
} from "@mantine/code-highlight";
import { transformerNotationErrorLevel } from "@shikijs/transformers";
import {
  createHighlighterCore,
  createJavaScriptRegexEngine,
  type HighlighterCore,
} from "shiki";
import { transformerErrorMessage } from "./shikiTransformer";

async function createShikiHighlighter() {
  return createHighlighterCore({
    langs: [import("@shikijs/langs-precompiled/ruby")],
    themes: [import("@shikijs/themes/github-light")],
    engine: createJavaScriptRegexEngine(),
  });
}

export const shikiAdapter = createShikiAdapter(() => createShikiHighlighter());
export const shikiAdapter2: CodeHighlightAdapter = {
  loadContext: createShikiHighlighter,
  getHighlighter: (ctx: HighlighterCore | undefined) => {
    if (!ctx) {
      return ({ code }) => ({ isHighlighted: false, highlightedCode: code });
    }
    return ({ code, language, colorScheme }) => ({
      isHighlighted: true,
      highlightedCode: ctx.codeToHtml(code, {
        lang: language,
        theme: "github-light",
        mergeWhitespaces: false,
        transformers: [
          transformerNotationErrorLevel(),
          transformerErrorMessage(),
        ],
      }),
    });
  },
};
