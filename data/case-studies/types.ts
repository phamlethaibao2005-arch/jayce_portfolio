import type { Localized } from "../types";

/** A selectable item in a list/detail explorer (icon is a key of ICONS). */
export type ExplorerItem = {
  id: string;
  icon: string;
  kicker: string;
  title: Localized;
  body: Localized;
  bullets?: Localized[];
  tags?: string[];
};

/** One step of an interactive flow (icon is a key of ICONS). */
export type FlowStep = {
  id: string;
  icon: string;
  tech?: string;
  title: Localized;
  description: Localized;
  /** Which variants (e.g. "online" / "offline") this step belongs to; all when omitted. */
  variants?: string[];
};

/** An architecture decision record: the call, why, and what it costs. */
export type Decision = {
  id: string;
  title: Localized;
  why: Localized;
  tradeoff: Localized;
};
