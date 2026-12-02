import { CodeHighlight } from "@mantine/code-highlight";
import { Box, Button, Card, Title } from "@mantine/core";
import { transformerNotationErrorLevel } from "@shikijs/transformers";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SourceCodeCopyButton } from "#/components/SourceCodeCopyButton";
import { embedError } from "#/utils/shikiEmbedError";
import { transformerErrorMessage } from "#/utils/shikiTransformer";

interface CodeProps {
  source: { code: string; error?: string };
  opened: boolean;
  toggle: () => void;
  disable: boolean;
}

export const SourceCodeTab = ({
  source,
  opened,
  toggle,
  disable,
}: CodeProps) => {
  const [t] = useTranslation();

  const scroll = useCallback((instance: HTMLDivElement | null) => {
    instance?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, []);
  // ソースコードをシンタックスハイライト付きのHTMLに変換
  useEffect(() => {
    if (!highlighter) return;
    const code = embedError(source.code, source.error ?? ""); // エラーメッセージをソースコードに埋め込む
    const html = highlighter.codeToHtml(code, {
      lang: "ruby",
      theme: "github-light",
      mergeWhitespaces: false,
      transformers: [
        transformerNotationErrorLevel(),
        transformerErrorMessage(),
      ],
    });
    setHtml(html);
  }, [source.code, source.error, highlighter]);

  return (
    <Card
      bg="neutral.0"
      miw="41rem"
      maw="65rem"
      w="100%"
      mb={opened ? "2rem" : "0"}
      withBorder
      bdrs={opened ? "16px" : "16px 16px 0px 0px"}
      bd="1px solid neutral.3"
    >
      <Button
        variant="subtle"
        onClick={toggle}
        h="2.25rem"
        bg={disable ? "transparent" : ""}
        disabled={disable}
        pt={6}
        pb={6}
      >
        <Title c={disable ? "neutral.4" : "primary.5"} size="1rem">
          {opened ? t("ソースコードを非表示") : t("ソースコードを表示")}
        </Title>
      </Button>

      {opened && (
        <Box ref={scroll} pos="relative" mt="1rem" w="100%">
          <SourceCodeCopyButton text={source.code} />
          <Box mah="30rem" style={{ overflow: "auto" }}>
            <CodeHighlight
              code={source.code}
              background="neutral.0"
              codeColorScheme="github-light"
              language="ruby"
              w="100%"
              styles={{
                code: {
                  padding: 0,
                  lineHeight: "24px",
                  fontSize: "16px",
                  backgroundColor: "#fff",
                  overflow: "auto",
                  marginTop: "1rem",
                  fontFamily: '"Noto Sans Mono", monospace',
                },
              }}
              fz="16px"
              withCopyButton={false}
            />
          </Box>
        </Box>
      )}
    </Card>
  );
};
