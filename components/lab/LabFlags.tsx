"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Switches the React Bits look on for the pages under /lab/ only. The live
 * pages render without this provider, so they keep today's design until the
 * new look is approved.
 */
export type LabFlags = { rb: boolean };

const OFF: LabFlags = { rb: false };
const ON: LabFlags = { rb: true };
const LabFlagsContext = createContext<LabFlags>(OFF);

export function LabFlagsProvider({ children }: { children: ReactNode }) {
  return <LabFlagsContext.Provider value={ON}>{children}</LabFlagsContext.Provider>;
}

export const useLabFlags = () => useContext(LabFlagsContext);
