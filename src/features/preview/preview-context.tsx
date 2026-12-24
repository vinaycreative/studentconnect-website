"use client";

import { createContext, useContext, type ReactNode } from "react";

export interface PreviewModeValue {
  enabled: boolean;
  basePath: string;
}

const DEFAULT_PREVIEW_MODE: PreviewModeValue = {
  enabled: false,
  basePath: "",
};

const PreviewModeContext = createContext<PreviewModeValue>(DEFAULT_PREVIEW_MODE);

export interface PreviewModeProviderProps {
  enabled: boolean;
  basePath?: string;
  children: ReactNode;
}

/**
 * Provides lightweight rendering-context flags to interactive Client Components
 * (enquiry form, nav links, mobile nav) without duplicating component trees.
 */
export function PreviewModeProvider({
  enabled,
  basePath = "/preview",
  children,
}: PreviewModeProviderProps) {
  const value: PreviewModeValue = enabled
    ? { enabled: true, basePath }
    : DEFAULT_PREVIEW_MODE;

  return (
    <PreviewModeContext.Provider value={value}>
      {children}
    </PreviewModeContext.Provider>
  );
}

export function usePreviewMode(): PreviewModeValue {
  return useContext(PreviewModeContext);
}
