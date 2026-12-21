import { setItemStatus, type DeliveryStatus } from "./wish-actions";

export type Recipient = { name?: string | null; email?: string | null };

type ButtonSpec = { label: string; next: DeliveryStatus; className?: string };

export function StatusButtons({ itemId, status, recipient, say, reload }: {
  itemId: number;
  status: string;
  recipient?: Recipient | null;
  say: (message: string) => void;
  reload: () => Promise<void>;
}) {
  const buttons = buttonsFor(status, recipient);
  if (!buttons) return null;
  return (
    <>
      {buttons.map((button) => (
        <button
          key={button.next}
          className={button.className}
          type="button"
          onClick={() => void setItemStatus(itemId, button.next, say, reload)}
        >
          {button.label}
        </button>
      ))}
    </>
  );
}

function buttonsFor(status: string, recipient: Recipient | null | undefined): ButtonSpec[] | null {
  if (status === "accepted") return [{ label: namedAction("Stage for", recipient, "Stage"), next: "staged" }];
  if (status === "staged") {
    return [
      { label: namedAction("Deliver to", recipient, "Deliver"), next: "delivered" },
      { label: "Unstage", next: "accepted", className: "quiet" },
    ];
  }
  if (status === "delivered") return [{ label: "Undeliver", next: "staged", className: "quiet" }];
  return null;
}

// Prefer the stored display name; fall back to email; otherwise keep the bare verb.
function namedAction(prefix: string, recipient: Recipient | null | undefined, fallback: string): string {
  const who = recipientLabel(recipient);
  if (!who) return fallback;
  return `${prefix} ${who}`;
}

function recipientLabel(recipient: Recipient | null | undefined): string {
  if (!recipient) return "";
  const name = trimmed(recipient.name);
  if (name) return name;
  return trimmed(recipient.email);
}

function trimmed(value: string | null | undefined): string {
  if (!value) return "";
  return value.trim();
}
