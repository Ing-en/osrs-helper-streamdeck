import assert from "node:assert/strict";
import test from "node:test";
import { patchSummary, selectTracked } from "../src/tracking.ts";

const dead = { crop: "DEAD", produce: "ANYHERB", done: 0 };
const growing = { crop: "GROWING", produce: "GUAM", done: 200 };
const ready = { crop: "HARVESTABLE", produce: "GUAM", done: 0 };

test("dead herbs never start a ready alert or shorten a healthy countdown", () => {
	for (const soonest of [true, false]) {
		assert.equal(patchSummary([dead], soonest, 100).state, "dead");
		assert.deepEqual(patchSummary([dead, growing], soonest, 100), { state: "countdown", end: 200 });
		assert.equal(patchSummary([dead, ready], soonest, 100).state, "ready");
	}
});

test("live patches still respect the timer preference and disease alert", () => {
	assert.equal(patchSummary([], true, 100).state, "unknown");
	assert.equal(patchSummary([{ ...growing, produce: "WEEDS" }], true, 100).state, "empty");
	assert.equal(patchSummary([ready, growing], true, 100).state, "ready");
	assert.equal(patchSummary([ready, growing], false, 100).state, "countdown");
	assert.equal(patchSummary([dead, { ...growing, crop: "DISEASED" }], true, 100).problem, "diseased");
});

test("the selected timer keeps its owning account even when a different client is first", () => {
	const timer = { id: "timer:Tea" };
	const accounts = [{ name: "First", tracking: [] }, { name: "Second", tracking: [timer] }];
	assert.deepEqual(selectTracked(accounts, timer.id), { account: "Second", item: timer });
	assert.equal(selectTracked(accounts, timer.id, "SECOND").account, "Second");
	assert.equal(selectTracked(accounts, timer.id, "First"), undefined);
	assert.equal(selectTracked(accounts, "missing"), undefined);
});
