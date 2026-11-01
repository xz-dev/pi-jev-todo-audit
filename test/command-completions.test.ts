import { expect, test } from "bun:test";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import makeExtension from "../index.js";
import { DEFAULT_CONFIG } from "../config.js";
import { OWNER_PID_ENV } from "../ownership.js";

test("/jev-audit completes full even when auditing is disabled, without running a judgment", async () => {
	type Command = Parameters<ExtensionAPI["registerCommand"]>[1];
	let command: Command | undefined;
	const owner = process.env[OWNER_PID_ENV];
	process.env[OWNER_PID_ENV] = String(process.pid);
	try {
		makeExtension({
			registerCommand: (name: string, value: Command) => {
				expect(name).toBe("jev-audit");
				command = value;
			},
		} as unknown as ExtensionAPI, { ...DEFAULT_CONFIG, enabled: false });
		const complete = command?.getArgumentCompletions;
		expect(complete).toBeTypeOf("function");
		for (const prefix of ["", "f", "fu", "full", "  fu", "\t"]) {
			expect(await complete!(prefix)).toEqual([{ value: "full", label: "full" }]);
		}
		for (const prefix of ["unknown", "full ", "full later", "full\tmore"]) {
			expect(await complete!(prefix)).toBeNull();
		}
	} finally {
		if (owner === undefined) delete process.env[OWNER_PID_ENV];
		else process.env[OWNER_PID_ENV] = owner;
	}
});
