import type { Skeleton } from "../types.ts";
import { HOGAN } from "./hogan.ts";
import { KANBAN } from "./kanban.ts";
import { MEISHI } from "./meishi.ts";
import { NOREN } from "./noren.ts";
import { OSHIBANA } from "./oshibana.ts";
import { TANZAKU } from "./tanzaku.ts";

export const SKELETONS: readonly Skeleton[] = [MEISHI, NOREN, TANZAKU, HOGAN, KANBAN, OSHIBANA];
export { HOGAN, KANBAN, MEISHI, NOREN, OSHIBANA, TANZAKU };
