# Project Plan: Bash Command Security Middleware Extension

**Goal:** Implement a Pi Extension that intercepts **every** LLM-issued call to the built-in `bash` tool, prompts the user for confirmation before execution, and cancels the call (with an LLM-facing nudge to not retry) when the user declines.

**Scope:** LLM-issued bash calls only (the `tool_call` event for `toolName === "bash"`). The user-typed `!` / `!!` bash invocations (`user_bash` event) are **out of scope**.

**Final Form:** Single-file extension (`security_middleware.ts`). No runtime npm dependencies — only built-in types from `@earendil-works/pi-coding-agent`.

**Development Location:** `.pi-dev/security_middleware/index.ts` (sandbox).
**Final Installation Target:** Single file `security_middleware.ts`, placed in `~/.pi/agent/extensions/` (global) after local validation in the project.

**Target Integration Point:** `pi.on("tool_call", ...)` event handler, narrowed with `isToolCallEventType("bash", event)` for typed input access.

---

## Status Snapshot (resumed mid-development)

The in-progress `index.ts` contains:
1. A default-export factory whose body is empty (just a placeholder comment).
2. A first iteration (dangerous-command-only) written **outside** the factory at module top level — invalid.
3. A second iteration (prompt on ALL commands) also written **outside** the factory at top level — invalid, also references out-of-scope `event` / `ctx` / `return`.

The second iteration reflects the correct intent. Remediation in Phase 1.5 below.

---

## Phase 1: Setup and Foundation
- [x] ✅ Create development directory structure (`.pi-dev/security_middleware`).
- [x] ✅ Initialize `plan.md`.
- [x] ✅ Implement initial Extension skeleton (factory function exporting default).
- [x] ✅ Define the `bash` tool input shape assumption — confirmed via docs as `{ command: string; timeout?: number }`, available typed through `isToolCallEventType("bash", event)`.

## Phase 1.5: Remediation (NEW — required before Phase 2 can complete)
- [x] ✅ Delete the first (dangerous-only) iteration block from `index.ts`.
- [x] ✅ Move the second (all-commands) iteration **inside** the default-export factory function.
- [x] ✅ Import and use `isToolCallEventType` from `@earendil-works/pi-coding-agent` to safely narrow `event.toolName === "bash"` and get typed `event.input.command`.
- [x] ✅ Decide on disposition of `package.json` / `package-lock.json` in the sandbox: since the final form is single-file with zero runtime deps, these are dev-only artifacts and will **not** be carried to the final extension. They may remain in `.pi-dev/` during development for editor/TS tooling.

## Phase 2: Middleware Implementation
- [x] ✅ Register `pi.on("tool_call", async (event, ctx) => { ... })` inside the factory.
- [x] ✅ Narrow with `isToolCallEventType("bash", event)`.
- [x] ✅ Call `ctx.ui.confirm(title, body)` for **every** bash invocation (no allow-list, no dangerous-pattern filtering). Body should include the full command verbatim so the user can review.
- [x] ✅ On decline, return `{ block: true, reason: "<nudge>" }` where the reason string is crafted to discourage the LLM from retrying the same or a similar command. Suggested wording:
    > "The user explicitly declined to run this bash command. Do not retry the same or a similar command. Ask the user how they would like to proceed, or choose a different approach that does not require this command."
- [x] ✅ On accept, return nothing (allow default execution).

## Phase 3: Testing and Refinement
- [ ] ⬜ Test 1 — Benign command (e.g., `ls`): confirm prompt appears; accepting runs the command; declining blocks it and surfaces the nudge reason to the LLM.
- [ ] ⬜ Test 2 — Multi-line / piped command: confirm full command renders in the confirmation body.
- [ ] ⬜ Test 3 — Cancel path: confirm the LLM receives the nudge and does not immediately retry the same command (observe at least one follow-up turn).
- [ ] ⬜ Test 4 — Ensure non-bash tool calls (`read`, `write`, `edit`, etc.) are **not** affected by the gate.

## Phase 4: Packaging and Installation
- [x] ✅ Copy the finalized contents of `.pi-dev/security_middleware/index.ts` into a single file named `security_middleware.ts`.
- [x] ✅ Place the single file at the project-local staging location `.pi/extensions/security_middleware.ts`.
- [ ] ⬜ After local validation, install to global extensions directory: `~/.pi/agent/extensions/security_middleware.ts`.
- [ ] ⬜ Verify auto-discovery / `/reload` picks it up.
- [x] ✅ Leave the `.pi-dev/` sandbox in place for future iterations (do not delete).

---

## Open Questions / Resolved Decisions
- ✅ Final form: single file (no `package.json` in final artifact).
- ✅ Scope: LLM-issued `bash` only — `user_bash` not intercepted.
- ✅ Cancellation: nudge the LLM not to retry via the `reason` string returned with `block: true`.
- ✅ The empty `.pi-dev/extensions` file is intentional — user-managed staging marker, do not remove.
