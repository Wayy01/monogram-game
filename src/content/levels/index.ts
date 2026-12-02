/**
 * THE LEVEL REGISTRY.
 *
 * Levels appear in the game in exactly this order. To add a level:
 *   1. `npm run levels:new -- <id> "<Name>"` (scaffolds a folder from `_template`)
 *   2. draw the art + illustration, then add the import below
 *   3. `npm run levels:check` to prove the puzzle has one logical solution
 *
 * Full guide: docs/ADDING_LEVELS.md
 */
import type { LevelDefinition } from "../types";

import sproutling from "./01-sproutling/level";
import puffcap from "./02-puffcap/level";
import emberfox from "./03-emberfox/level";
import moonmoth from "./04-moonmoth/level";
import wyrmling from "./05-wyrmling/level";
import bellytap from "./06-bellytap/level";
import puddlehop from "./07-puddlehop/level";
import paperwing from "./08-paperwing/level";
import inkkoi from "./09-inkkoi/level";
import crowmask from "./10-crowmask/level";
import lampwick from "./11-lampwick/level";
import beckonpaw from "./12-beckonpaw/level";
import shishimaru from "./13-shishimaru/level";
import hopbrella from "./14-hopbrella/level";
import mochibun from "./15-mochibun/level";
import sumi from "./16-sumi/level";
import grinhorn from "./17-grinhorn/level";
import cinderplume from "./18-cinderplume/level";
import twintail from "./19-twintail/level";
import stormcoil from "./20-stormcoil/level";
import scowlshell from "./21-scowlshell/level";
import driftjelly from "./22-driftjelly/level";
import lanternmaw from "./23-lanternmaw/level";
import kamemaru from "./24-kamemaru/level";
import hollowhale from "./25-hollowhale/level";
// @level-imports (new imports go above this line — `npm run levels:new` inserts here)

export const LEVEL_DEFINITIONS: readonly LevelDefinition[] = [
  sproutling,
  puffcap,
  emberfox,
  moonmoth,
  wyrmling,
  bellytap,
  puddlehop,
  paperwing,
  inkkoi,
  crowmask,
  lampwick,
  beckonpaw,
  shishimaru,
  hopbrella,
  mochibun,
  sumi,
  grinhorn,
  cinderplume,
  twintail,
  stormcoil,
  scowlshell,
  driftjelly,
  lanternmaw,
  kamemaru,
  hollowhale,
  // @level-list (new levels go above this line)
];
