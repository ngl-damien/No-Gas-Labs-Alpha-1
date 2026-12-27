import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFile(resolve(root, path), "utf8");

test("Founder transition manifest routes both existing task IDs to Greenfield", async () => {
  const manifest = JSON.parse(await read("docs/operations/hourly-agents/TRANSITION_MANIFEST.json"));
  assert.equal(manifest.directive_id, "NGL-FOUNDER-REPOSITORY-TRANSITION-2026-12-24");
  assert.equal(manifest.repositories.bootstrap_and_steering.full_name, "ngl-damien/No-Gas-Labs-Alpha-1");
  assert.equal(manifest.repositories.substantive_work_target.full_name, "ngl-damien/Greenfield-Foundation-");
  assert.equal(manifest.repositories.bootstrap_and_steering.role, "BOOTSTRAP_AND_TRANSITION_CONTROL_PLANE_ONLY");
  assert.deepEqual(
    manifest.workers.map((worker) => [worker.worker, worker.task_id]),
    [
      ["A", "6ac6c77de7ac81918e446a49ea330eb6"],
      ["B", "6ac307e1e9bc8191ae21d22f94743802"]
    ]
  );
  assert.deepEqual(manifest.workers.map((worker) => worker.identity_rule.fallback), ["EXACT_SAVED_TASK_TITLE", "EXACT_SAVED_TASK_TITLE"]);
  assert.equal(manifest.state_management.direct_main_state_writes, false);
  assert.equal(manifest.state_management.per_worker_state_single_writer, true);
});

test("both worker seed states preserve their initial fail-closed bootstrap snapshot", async () => {
  const a = JSON.parse(await read("docs/operations/hourly-agents/WORKER_A_STATE.json"));
  const b = JSON.parse(await read("docs/operations/hourly-agents/WORKER_B_STATE.json"));
  for (const state of [a, b]) {
    assert.equal(state.transition_status, "BLOCKED_TARGET_BOOTSTRAP");
    assert.equal(state.target_repository.full_name, "ngl-damien/Greenfield-Foundation-");
    assert.equal(state.target_repository.root_agents_status, "HTTP_404");
    assert.equal(state.target_repository.source_inspection, "NOT_PERFORMED");
    assert.equal(state.lease.status, "NONE");
    assert.equal(state.scheduler_observation.enabled, false);
  }
  assert.notEqual(a.state_branch, b.state_branch);
  assert.notEqual(a.task_id, b.task_id);
});

test("Alpha-1 root instructions and shared protocol require transition discovery before inspection", async () => {
  const agents = await read("AGENTS.md");
  const protocol = await read("docs/operations/RALPH_SHARED_HOURLY_SCHEDULER_PROTOCOL.md");
  for (const text of [agents, protocol]) {
    assert.match(text, /FOUNDER_REPOSITORY_TRANSITION\.md/);
    assert.match(text, /TRANSITION_MANIFEST\.json/);
    assert.match(text, /Greenfield-Foundation-/);
  }
});

test("transition directive preserves the bootstrap stop and only the Founder-authorized AGENTS exception", async () => {
  const directive = await read("docs/operations/hourly-agents/FOUNDER_REPOSITORY_TRANSITION.md");
  const manifest = JSON.parse(await read("docs/operations/hourly-agents/TRANSITION_MANIFEST.json"));
  assert.match(directive, /first repository operation in Greenfield/);
  assert.match(directive, /BLOCKED_MISSING_ROOT_AGENTS/);
  assert.match(directive, /Founder-authorized bootstrap exception/);
  assert.match(directive, /does not include merging that PR or changing any other target file as part of the bootstrap action/);
  assert.match(directive, /scheduled workers remain blocked until the root instructions are merged to Greenfield/);
  assert.match(directive, /Do not fall back to Alpha-1 product work/);
  assert.equal(
    manifest.repositories.substantive_work_target.bootstrap_status,
    "ROOT_AGENTS_MERGED_AND_READ_ON_MAIN; PROJECT_DOCS_READ; CHECKPOINT_AND_RELAY_NOT_PRESENT"
  );
  assert.equal(
    manifest.repositories.substantive_work_target.root_agents_observation.current_observation.default_branch_status,
    "PRESENT_ON_MAIN; FETCHED_AND_READ_IN_FULL"
  );
  assert.equal(manifest.repositories.substantive_work_target.target_bootstrap_followup.project_manager, "HTTP_404_NOT_PRESENT");
  assert.equal(manifest.worker_state_observation.worker_a_state_branch, "NOT_FOUND_IN_EXACT_BRANCH_SEARCH");
  assert.equal(manifest.worker_state_observation.worker_b_state_branch, "NOT_FOUND_IN_EXACT_BRANCH_SEARCH");
  assert.equal(manifest.scheduler_observation.worker_a.enabled, null);
  assert.equal(manifest.scheduler_observation.worker_b.enabled, null);
  assert.equal(manifest.repositories.substantive_work_target.founder_authorization.merge_authorized, false);
  assert.equal(manifest.repositories.substantive_work_target.founder_authorization.other_target_writes_authorized, false);
});

test("the legacy registry retains both existing task identities", async () => {
  const registry = JSON.parse(await read("docs/operations/hourly-agents/REGISTRY.json"));
  const ids = new Set(registry.agents.map((agent) => agent.id));
  assert.ok(ids.has("6ac6c77de7ac81918e446a49ea330eb6"));
  assert.ok(ids.has("6ac307e1e9bc8191ae21d22f94743802"));
});
