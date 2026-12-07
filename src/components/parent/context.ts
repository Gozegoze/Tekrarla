import { createContext, useContext } from "react";
import type { Category } from "@/data/words";
import type { useCards } from "@/hooks/use-cards";
import type { useFamily } from "@/hooks/use-family";
import type { useRecordings } from "@/hooks/use-recordings";
import type { useSettings } from "@/hooks/use-settings";
import type { RecordCard } from "@/lib/cards";
import type { CustomCard } from "@/lib/custom-cards";
import type { FamilySpace } from "@/lib/family-space";
import type { Lang, Text } from "@/lib/i18n";

/** Everything the tabs of the parent space share. It only exists once the code is accepted. */
export type ParentSpaceValue = {
  t: Text;
  lang: Lang;
  /** The family this space belongs to, and the language its child learns. */
  space: FamilySpace;
  /** What every server call is sent: the secret code, marked with its family. */
  code: string;
  /** Forgets the code on this device: the code screen comes back. */
  forgetCode: () => void;
  settings: ReturnType<typeof useSettings>["settings"];
  update: ReturnType<typeof useSettings>["update"];
  recordings: ReturnType<typeof useRecordings>;
  cardsState: ReturnType<typeof useCards>;
  family: ReturnType<typeof useFamily>;
  groups: { category: Category; cards: RecordCard[] }[];
  /** Every card of the app, family cards left out. */
  cards: RecordCard[];
  /** Everyone who recorded, or owns a family card. */
  people: string[];
  /** The secret recording link. */
  link: string;
  /** "Prévenir la famille": words added since this moment, and whom the message is for. */
  since: string;
  setSince: (since: string) => void;
  person: string | null;
  setPerson: (person: string | null) => void;
  fresh: CustomCard[];
  /** How many of the new words this person has not recorded yet. */
  missingFor: (name: string) => number;
};

export const ParentSpaceContext = createContext<ParentSpaceValue | null>(null);

export function useParentSpace(): ParentSpaceValue {
  const value = useContext(ParentSpaceContext);
  if (!value) throw new Error("outside the parent space");
  return value;
}
