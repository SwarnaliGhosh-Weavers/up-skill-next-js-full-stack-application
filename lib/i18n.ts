import messages from "./messages.json";

type Lang = keyof typeof messages;

export function getMessages(lang?: string | null) {
  const locale: Lang = (lang && lang in messages ? lang : "en") as Lang;
  return messages[locale];
}
