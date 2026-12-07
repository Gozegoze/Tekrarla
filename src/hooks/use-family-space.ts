import { createContext, useContext } from "react";
import { DEFAULT_SPACE, type FamilySpace } from "@/lib/family-space";

/**
 * The family whose app is on screen. Pages under /f/<slug> provide it; everywhere else it is
 * the first family, so its pages behave exactly as they always did.
 */
export const FamilySpaceContext = createContext<FamilySpace>(DEFAULT_SPACE);

export function useFamilySpace(): FamilySpace {
  return useContext(FamilySpaceContext);
}
