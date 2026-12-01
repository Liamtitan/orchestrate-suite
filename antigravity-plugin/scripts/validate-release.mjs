#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_FILES = new Set([
  ".gitattributes",
  ".gitignore",
  "README.md",
  "VERSION",
  "plugins/orchestrate-development/README.md",
  "plugins/orchestrate-development/assets/logo.svg",
  "plugins/orchestrate-development/plugin.json",
  "plugins/orchestrate-development/skills/orchestrate-development/SKILL.md",
  "plugins/orchestrate-development/skills/orchestrate-development/assets/handoff.template.md",
  "plugins/orchestrate-development/skills/orchestrate-development/assets/plan.template.md",
  "plugins/orchestrate-development/skills/orchestrate-development/assets/problem.template.md",
  "plugins/orchestrate-development/skills/orchestrate-development/assets/work.template.md",
  "plugins/orchestrate-development/skills/orchestrate-development/references/decide.md",
  "plugins/orchestrate-development/skills/orchestrate-development/references/execute-slice.md",
  "plugins/orchestrate-development/skills/orchestrate-development/references/plan-slice.md",
  "plugins/orchestrate-development/skills/orchestrate-development/references/review.md",
  "plugins/orchestrate-development/skills/orchestrate-development/references/understand.md",
  "plugins/orchestrate-development/skills/orchestrate-development/references/verify.md",
  "projections/capability-matrix.json",
  "projections/orchestrate-development.json",
  "scripts/projection-doctor.mjs",
  "scripts/validate-release.mjs",
]);
const ALLOWED_MANIFEST_KEYS = new Set([
  "name",
  "description",
  "logo",
  "suggestedPrompts",
  "displayName",
  "version",
  "author",
  "homepage",
  "repository",
  "disabled",
]);
const EXPECTED_CAPABILITY_STATUSES = [
  "LOSSLESS",
  "ADAPTED",
  "LOSSY",
  "HOST_EXCLUDED",
  "UNVERIFIED",
];
const CANONICAL_SOURCE_TREE =
  "945462e450f60c2d512db9d0f7527753f83c7a91f2f04bae21e0424301231e56";
const PORTABLE_SKILL_TREE =
  "7e4258573c5f0531707463178a1f30eaf1358ee1d55a5788e13f59a59bd31791";
const FORBIDDEN_PATH_PARTS = [
  "archive/",
  "backups/",
  "evidence/",
  "maintenance/",
  ".orchestrate/",
  ".codex-plugin/",
  "agents/openai.yaml",
  ".git/",
  "raw.stdout.jsonl",
  "task-stdout",
  "transcript",
  "chatlog",
];
const PRIVATE_PATTERNS = new Map([
  ["private_key", /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
  [
    "sensitive_assignment",
    /(?:api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|password)\s*[:=]\s*["'][^"']{6,}/i,
  ],
  [
    "token_like",
    /(?:sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16})/i,
  ],
  ["windows_absolute_path", /[A-Za-z]:\\/],
  [
    "user_profile",
    new RegExp(
      "(?:C:" +
        "\\\\" +
        "Users" +
        "\\\\" +
        "|/" +
        "home/[^/]+/|/" +
        "Users/[^/]+/)",
      "i",
    ),
  ],
  [
    "session_uuid",
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i,
  ],
]);

function fail(category) {
  throw new Error(category);
}

function assert(condition, category) {
  if (!condition) {
    fail(category);
  }
}

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function compareUtf8(left, right) {
  return Buffer.compare(Buffer.from(left, "utf8"), Buffer.from(right, "utf8"));
}

function listFiles(root) {
  const files = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (directory === root && entry.name === ".git") {
        continue;
      }
      const target = path.join(directory, entry.name);
      const stat = fs.lstatSync(target);
      assert(!stat.isSymbolicLink(), "symbolic_link");
      if (stat.isDirectory()) {
        visit(target);
      } else if (stat.isFile()) {
        files.push(toPosix(path.relative(root, target)));
      } else {
        fail("special_file");
      }
    }
  };
  visit(root);
  return files.sort(compareUtf8);
}

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function readJson(relative) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, relative), "utf8"));
  } catch {
    fail("invalid_json");
  }
}

function sameSet(left, right) {
  return left.size === right.size && [...left].every((item) => right.has(item));
}

function treeSha256(entries) {
  const records = [...entries]
    .sort((left, right) => compareUtf8(left.path, right.path))
    .map((entry) => `${entry.path}\0${entry.bytes}\0${entry.sha256}\n`);
  return sha256(Buffer.from(records.join(""), "utf8"));
}

function validatePluginManifest(expectedPluginVersion) {
  const manifest = readJson("plugins/orchestrate-development/plugin.json");
  assert(
    manifest && typeof manifest === "object" && !Array.isArray(manifest),
    "manifest_type",
  );
  for (const key of Object.keys(manifest)) {
    assert(ALLOWED_MANIFEST_KEYS.has(key), "manifest_unknown_field");
  }
  assert(manifest.name === "orchestrate-development", "manifest_name");
  assert(manifest.displayName === "Orchestrate Development", "manifest_display_name");
  assert(manifest.version === expectedPluginVersion, "manifest_version");
  assert(
    typeof manifest.description === "string" && manifest.description.trim().length > 0,
    "manifest_description",
  );
  assert(manifest.author?.name === "Liamtitan", "manifest_author");
  assert(
    manifest.repository?.type === "git" &&
      manifest.repository?.url === "https://github.com/Liamtitan/orchestrate-suite",
    "manifest_repository",
  );
  assert(manifest.logo === "assets/logo.svg", "manifest_logo");
  const logoPath = path.join(ROOT, "plugins/orchestrate-development", manifest.logo);
  assert(fs.existsSync(logoPath) && fs.lstatSync(logoPath).isFile(), "manifest_logo_missing");
  assert(
    Array.isArray(manifest.suggestedPrompts) &&
      manifest.suggestedPrompts.length > 0 &&
      manifest.suggestedPrompts.length <= 3 &&
      manifest.suggestedPrompts.every(
        (prompt) => typeof prompt === "string" && prompt.trim().length > 0,
      ),
    "manifest_suggested_prompts",
  );
  return manifest;
}

function validateProjection(expectedSourceVersion, expectedPluginVersion) {
  const projection = readJson("projections/orchestrate-development.json");
  assert(
    projection.format === "orchestrate-development/antigravity-plugin-projection/v1",
    "projection_format",
  );
  assert(projection.target_host === "antigravity", "projection_target_host");
  assert(projection.mode === "PORTABLE_SUBSET_BYTE_EXACT", "projection_mode");
  assert(projection.source_version === expectedSourceVersion, "projection_source_version");
  assert(projection.plugin_version === expectedPluginVersion, "projection_plugin_version");
  assert(
    projection.source_tree_sha256 === CANONICAL_SOURCE_TREE,
    "projection_source_tree_binding",
  );
  assert(
    projection.projected_tree_sha256 === PORTABLE_SKILL_TREE,
    "projection_portable_tree_binding",
  );
  assert(Array.isArray(projection.entries), "projection_entries_type");
  assert(
    Array.isArray(projection.excluded_host_specific_entries) &&
      projection.excluded_host_specific_entries.length === 1,
    "projection_excluded_entries_type",
  );

  const destination = path.resolve(ROOT, String(projection.destination));
  assert(
    destination.startsWith(`${ROOT}${path.sep}`),
    "projection_destination_escape",
  );
  const actualFiles = new Set(listFiles(destination));
  const expectedFiles = new Set(projection.entries.map((entry) => String(entry.path)));
  assert(sameSet(actualFiles, expectedFiles), "projection_inventory");

  const actualEntries = [];
  for (const entry of projection.entries) {
    const relativePath = String(entry.path);
    const target = path.resolve(destination, relativePath);
    assert(target.startsWith(`${destination}${path.sep}`), "projection_entry_escape");
    const data = fs.readFileSync(target);
    const actual = {
      path: relativePath,
      bytes: data.length,
      sha256: sha256(data),
    };
    assert(actual.bytes === entry.bytes, "projection_bytes");
    assert(actual.sha256 === entry.sha256, "projection_sha256");
    actualEntries.push(actual);
  }
  assert(treeSha256(actualEntries) === PORTABLE_SKILL_TREE, "projection_target_tree");

  const reconstructedCanonical = [
    ...actualEntries,
    ...projection.excluded_host_specific_entries.map((entry) => ({
      path: String(entry.path),
      bytes: Number(entry.bytes),
      sha256: String(entry.sha256),
    })),
  ];
  assert(
    treeSha256(reconstructedCanonical) === CANONICAL_SOURCE_TREE,
    "projection_canonical_reconstruction",
  );
}

function validateCapabilityMatrix(expectedSourceVersion, expectedPluginVersion) {
  const matrix = readJson("projections/capability-matrix.json");
  assert(
    matrix.format === "orchestrate-development/host-capability-matrix/v1",
    "capability_matrix_format",
  );
  assert(matrix.source_version === expectedSourceVersion, "capability_matrix_source_version");
  assert(matrix.plugin_version === expectedPluginVersion, "capability_matrix_plugin_version");
  assert(
    matrix.canonical_authority === "package/orchestrate-development",
    "capability_matrix_authority",
  );
  assert(
    matrix.canonical_source_tree_sha256 === CANONICAL_SOURCE_TREE,
    "capability_matrix_canonical_tree",
  );
  assert(
    matrix.portable_skill_tree_sha256 === PORTABLE_SKILL_TREE,
    "capability_matrix_portable_tree",
  );
  assert(
    Array.isArray(matrix.hosts) &&
      matrix.hosts.length === 2 &&
      matrix.hosts[0] === "codex" &&
      matrix.hosts[1] === "antigravity",
    "capability_matrix_hosts",
  );
  assert(
    Array.isArray(matrix.allowed_statuses) &&
      matrix.allowed_statuses.length === EXPECTED_CAPABILITY_STATUSES.length &&
      EXPECTED_CAPABILITY_STATUSES.every(
        (status, index) => matrix.allowed_statuses[index] === status,
      ),
    "capability_matrix_allowed_statuses",
  );
  const allowedStatuses = new Set(matrix.allowed_statuses);
  assert(
    Array.isArray(matrix.competing_orchestrator_signatures) &&
      matrix.competing_orchestrator_signatures.length > 0 &&
      matrix.competing_orchestrator_signatures.every(
        (item) => typeof item === "string" && /^[a-z0-9-]+$/.test(item),
      ),
    "capability_matrix_competing_signatures",
  );
  assert(
    Array.isArray(matrix.capabilities) && matrix.capabilities.length > 0,
    "capability_matrix_entries",
  );
  const seenIds = new Set();
  for (const capability of matrix.capabilities) {
    assert(
      typeof capability.id === "string" && /^[a-z0-9_]+$/.test(capability.id),
      "capability_matrix_entry_id",
    );
    assert(!seenIds.has(capability.id), "capability_matrix_duplicate_id");
    seenIds.add(capability.id);
    assert(
      typeof capability.title === "string" && capability.title.trim().length > 0,
      "capability_matrix_entry_title",
    );
    assert(
      typeof capability.operator_note === "string" &&
        capability.operator_note.trim().length > 0,
      "capability_matrix_operator_note",
    );
    for (const host of matrix.hosts) {
      const hostRecord = capability[host];
      assert(hostRecord && typeof hostRecord === "object", "capability_matrix_host_record");
      assert(allowedStatuses.has(hostRecord.status), "capability_matrix_host_status");
      assert(
        typeof hostRecord.surface === "string" && hostRecord.surface.trim().length > 0,
        "capability_matrix_host_surface",
      );
    }
  }
}

function validateHygieneAndPrivacy(files) {
  for (const relative of files) {
    const normalized = relative.toLowerCase();
    assert(
      !FORBIDDEN_PATH_PARTS.some((fragment) => normalized.includes(fragment)),
      "forbidden_path",
    );
    const raw = fs.readFileSync(path.join(ROOT, relative));
    assert(!raw.includes(0x0d), "crlf_line_ending");
    const text = raw.toString("utf8");
    for (const [category, pattern] of PRIVATE_PATTERNS.entries()) {
      assert(!pattern.test(text), category);
    }
  }
}

function main() {
  const files = listFiles(ROOT);
  assert(files.length === 22, "projection_file_count");
  assert(sameSet(new Set(files), EXPECTED_FILES), "projection_file_inventory");
  const versionRaw = fs.readFileSync(path.join(ROOT, "VERSION"), "utf8");
  assert(versionRaw === "v0.2.1\n", "suite_version");
  const sourceVersion = versionRaw.trim();
  const pluginVersion = sourceVersion.replace(/^v/, "");
  validatePluginManifest(pluginVersion);
  validateProjection(sourceVersion, pluginVersion);
  validateCapabilityMatrix(sourceVersion, pluginVersion);
  validateHygieneAndPrivacy(files);
  process.stdout.write(
    `ANTIGRAVITY_PLUGIN_PROJECTION_PASS files=22 core_portable=${PORTABLE_SKILL_TREE} canonical_source=${CANONICAL_SOURCE_TREE}\n`,
  );
}

try {
  main();
} catch (error) {
  const category = error instanceof Error ? error.message : "validation_failed";
  process.stderr.write(`ANTIGRAVITY_PLUGIN_PROJECTION_FAIL reason=${category}\n`);
  process.exitCode = 1;
}
