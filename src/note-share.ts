const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const parseShareEmails = (value: string) =>
  value
    .split(/[,;\s]+/)
    .map((item) => item.trim())
    .filter(Boolean);

export const invalidShareEmails = (emails: string[]) =>
  emails.filter((email) => !EMAIL_PATTERN.test(email));

export const defaultShareBody = (title: string, filename: string) =>
  [
    "Hi,",
    "",
    `I'm sharing the note "${title.trim() || "Untitled"}" with you.`,
    `Please attach the downloaded PDF (${filename}) to this email.`,
    "",
    "Thanks",
  ].join("\n");

export const buildShareMailto = ({
  emails,
  subject,
  body,
}: {
  emails: string[];
  subject: string;
  body: string;
}) => {
  return `mailto:${emails.join(",")}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
};
