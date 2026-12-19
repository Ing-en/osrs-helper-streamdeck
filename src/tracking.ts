import type { Account, TrackedItem } from "./state";

export type TrackedSelection = { account: string; item: TrackedItem };

/** Keep the owner with the item so a key press focuses the account that supplied the display. */
export function selectTracked(accounts: Account[], id?: string, account?: string): TrackedSelection | undefined {
	if (!id) {
		return undefined;
	}
	const wanted = account?.toLowerCase();
	for (const a of accounts) {
		if (wanted && a.name.toLowerCase() !== wanted) {
			continue;
		}
		const item = a.tracking.find((t) => t.id === id);
		if (item) {
			return { account: a.name, item };
		}
	}
	return undefined;
}

export type Prediction = { produce: string; crop: string; done: number };

/** Dead crops have no harvest time. Keep them out of both the earliest and latest countdowns. */
export function patchSummary(patches: Prediction[], preferSoonest: boolean, now: number): Pick<TrackedItem, "state" | "end" | "problem"> {
	let end: number | undefined;
	let dead = false;
	let diseased = false;
	for (const p of patches) {
		if (p.crop === "DEAD") {
			dead = true;
		} else if (p.crop === "DISEASED") {
			diseased = true;
		} else if (p.produce !== "WEEDS" && p.produce !== "SCARECROW" && p.crop !== "EMPTY" && p.crop !== "FILLING") {
			end = end === undefined ? p.done : preferSoonest ? Math.min(end, p.done) : Math.max(end, p.done);
		}
	}
	if (diseased) {
		return { state: "diseased", end: end ?? 0, problem: "diseased" };
	}
	if (end !== undefined) {
		return { state: end <= now ? "ready" : "countdown", end };
	}
	return { state: dead ? "dead" : patches.length ? "empty" : "unknown", end: 0 };
}
