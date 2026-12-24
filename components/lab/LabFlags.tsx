"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Switches the React Bits look on or off for the whole site. It is on (live
 * since Dec 24, 2026). To go back to the previous look, make OFF the default
 * below; that design is also saved on the branch
 * design-before-react-bits-2026-12-24.
 */
export type LabFlags = { rb: boolean };

const OFF: LabFlags = { rb: false };
const ON: LabFlags = { rb: true };
const LabFlagsContext = createContext<LabFlags>(ON);

export function LabFlagsProvider({ children }: { children: ReactNode }) {
  return <LabFlagsContext.Provider value={ON}>{children}</LabFlagsContext.Provider>;
}

export const useLabFlags = () => useContext(LabFlagsContext);
