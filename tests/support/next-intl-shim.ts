type MessageNode = string | { [key: string]: MessageNode };

function getMessage(
  messages: Record<string, MessageNode>,
  key: string,
): string {
  const value = key
    .split(".")
    .reduce<MessageNode | undefined>((current, segment) => {
      if (typeof current === "string" || current === undefined) {
        return undefined;
      }

      return current[segment];
    }, messages);

  if (typeof value !== "string") {
    throw new Error(`Missing message for key: ${key}`);
  }

  return value;
}

function formatPlural(
  message: string,
  values: Record<string, string | number>,
) {
  return message.replace(
    /\{(\w+),\s*plural,\s*one\s*\{([^}]*)\}\s*other\s*\{([^}]*)\}\}/g,
    (_, variableName: string, oneCase: string, otherCase: string) => {
      const rawValue = values[variableName];
      const count =
        typeof rawValue === "number" ? rawValue : Number(rawValue ?? 0);
      const template = count === 1 ? oneCase : otherCase;

      return template.replace(/#/g, String(count));
    },
  );
}

function formatInterpolations(
  message: string,
  values: Record<string, string | number>,
) {
  return message.replace(/\{(\w+)\}/g, (_, variableName: string) => {
    const value = values[variableName];
    return value === undefined ? "" : String(value);
  });
}

export function createTranslator({
  messages,
}: {
  locale: string;
  messages: Record<string, MessageNode>;
}) {
  return (key: string, values: Record<string, string | number> = {}) => {
    const message = getMessage(messages, key);
    const withPlural = formatPlural(message, values);
    return formatInterpolations(withPlural, values);
  };
}
