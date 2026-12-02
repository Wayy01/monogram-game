import type { LevelDefinition } from "./types";

/**
 * Identity helper that gives level files full type-checking and editor
 * autocomplete. Validation happens in `npm run levels:check` and in tests.
 */
export function defineLevel<const T extends LevelDefinition>(level: T): T {
  return level;
}
