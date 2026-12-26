import {
  CameraIcon,
  MailIcon,
  MessageCircleIcon,
  Music2Icon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CONTACT_CHANNEL_IDS,
  type ContactChannelId,
  EXTERNAL_LINK_PROPS,
} from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { cn } from "@/lib/utils";
import type { ContactChannel } from "@/types";

// Lucide ships no brand marks, so each channel uses a generic icon.
const CHANNEL_ICONS: Record<ContactChannelId, LucideIcon> = {
  [CONTACT_CHANNEL_IDS.whatsapp]: MessageCircleIcon,
  [CONTACT_CHANNEL_IDS.email]: MailIcon,
  [CONTACT_CHANNEL_IDS.instagram]: CameraIcon,
  [CONTACT_CHANNEL_IDS.facebook]: UsersIcon,
  [CONTACT_CHANNEL_IDS.tiktok]: Music2Icon,
};

interface ContactLinksProps {
  channels: readonly ContactChannel[];
  dictionary: Dictionary["contact"];
  /** `buttons` for call-to-action areas, `list` for quiet link columns. */
  variant?: "buttons" | "list";
  className?: string;
}

export function ContactLinks({
  channels,
  dictionary,
  variant = "list",
  className,
}: ContactLinksProps) {
  const isButtons = variant === "buttons";

  return (
    <ul
      className={cn(
        "flex",
        isButtons ? "flex-wrap justify-center gap-3" : "flex-col items-start",
        className,
      )}
    >
      {channels.map(({ id, href }) => {
        const Icon = CHANNEL_ICONS[id];
        const isMain = id === CONTACT_CHANNEL_IDS.whatsapp;
        const opensInNewTab = id !== CONTACT_CHANNEL_IDS.email;
        const link = (
          <a
            href={href}
            {...(opensInNewTab && EXTERNAL_LINK_PROPS)}
            className={
              isButtons
                ? "group/channel"
                : "group/channel link-underline inline-flex min-h-11 items-center gap-3 rounded-md transition-colors hover:text-link"
            }
          >
            <Icon
              aria-hidden
              className="size-5 shrink-0 transition-[translate] motion-safe:group-hover/channel:-translate-y-0.5"
            />
            {dictionary.channels[id]}
            {opensInNewTab ? (
              <span className="sr-only"> ({dictionary.opensInNewTab})</span>
            ) : null}
          </a>
        );

        return (
          <li
            key={id}
            // The main action takes a row of its own above the other channels.
            className={cn(
              isButtons && isMain && "flex basis-full justify-center",
            )}
          >
            {isButtons ? (
              <Button
                asChild
                variant={isMain ? "default" : "outline"}
                size={isMain ? "lg" : "default"}
              >
                {link}
              </Button>
            ) : (
              link
            )}
          </li>
        );
      })}
    </ul>
  );
}
