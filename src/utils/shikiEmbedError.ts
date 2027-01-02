const clamp = (min: number, max: number) => (value: number) =>
  Math.max(min, Math.min(max, value));

export const embedError = (sourceCode: string, error: string) => {
  const match = error?.match(
    /input:(?<line>\d+):(?<column>\d+): (?<message>.+)/
  );
  if (!match?.groups) return sourceCode;

  const lines = sourceCode.replaceAll("\r\n", "\n").split("\n");
  const groups = match.groups as {
    line: string;
    column: string;
    message: string;
  };

  // INFO: mrbcのバグで、最終行がコメントのときエラーの行番号が(最終行+1)になる場合がある(mrbc4.1で解消済み)
  // clampで対処
  const line = clamp(1, lines.length)(parseInt(groups.line, 10));
  const column = clamp(0, Infinity)(parseInt(groups.column, 10));
  const text = lines.at(line - 1);
  if (text == null) return sourceCode;

  // INFO: mrbcのバグで、エラーの列番号がインデントを無視した値になる場合がある(mrbc4.1で解消済み)
  // 4.1以前と以後で一貫した対応ができないためここでの対処はしない
  lines[line - 1] =
    `${text} // [!code error]\n// [!code errorMessage:${column} ${groups.message}]`;

  return lines.join("\n");
};
