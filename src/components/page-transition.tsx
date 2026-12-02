import { ViewTransition, type ReactNode } from "react";

const directional = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "none" } as const;

/**
 * Wrap each page's content so navigations tagged with
 * `transitionTypes={["nav-forward"]}` / `["nav-back"]` slide directionally.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={directional} exit={directional} default="none">
      {children}
    </ViewTransition>
  );
}
