#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_FILES = new Set([
  ".agents/plugins/marketplace.json",
  ".gitattributes",
  ".github/ISSUE_TEMPLATE/bug_report.yml",
  ".github/ISSUE_TEMPLATE/config.yml",
  ".github/ISSUE_TEMPLATE/feature_request.yml",
  ".github/PULL_REQUEST_TEMPLATE.md",
  ".github/workflows/validate.yml",
  ".gitignore",
  "CHANGELOG.md",
  "CODE_OF_CONDUCT.md",
  "CONTRIBUTING.md",
  "LICENSE",
  "README.md",
  "SECURITY.md",
  "VERSION",
  "antigravity-plugin/.gitattributes",
  "antigravity-plugin/.gitignore",
  "antigravity-plugin/README.md",
  "antigravity-plugin/VERSION",
  "antigravity-plugin/plugins/orchestrate-development/README.md",
  "antigravity-plugin/plugins/orchestrate-development/assets/logo.svg",
  "antigravity-plugin/plugins/orchestrate-development/plugin.json",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/SKILL.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/assets/handoff.template.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/assets/plan.template.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/assets/problem.template.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/assets/work.template.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/references/decide.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/references/execute-slice.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/references/plan-slice.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/references/review.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/references/understand.md",
  "antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/references/verify.md",
  "antigravity-plugin/projections/capability-matrix.json",
  "antigravity-plugin/projections/orchestrate-development.json",
  "antigravity-plugin/scripts/projection-doctor.mjs",
  "antigravity-plugin/scripts/validate-release.mjs",
  "plugins/orchestrate-compact-continuity/.codex-plugin/plugin.json",
  "plugins/orchestrate-compact-continuity/README.md",
  "plugins/orchestrate-compact-continuity/hooks/hooks.json",
  "plugins/orchestrate-compact-continuity/scripts/compact-continuity.mjs",
  "plugins/orchestrate-development/.codex-plugin/plugin.json",
  "plugins/orchestrate-development/skills/orchestrate-development/SKILL.md",
  "plugins/orchestrate-development/skills/orchestrate-development/agents/openai.yaml",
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
  "projections/orchestrate-compact-continuity.json",
  "projections/orchestrate-development.json",
  "scripts/validate-release.mjs",
]);
const CORE_TREE = "945462e450f60c2d512db9d0f7527753f83c7a91f2f04bae21e0424301231e56";
const COMPANION_TREE = "3288a71dfd821b60af1b3cd34faef01e368a17aab839ce96e0668a5668153962";
const ANTIGRAVITY_PORTABLE_TREE =
  "7e4258573c5f0531707463178a1f30eaf1358ee1d55a5788e13f59a59bd31791";
const FORBIDDEN_PATH_PARTS = [
  "archive/",
  "backups/",
  "evidence/",
  "maintenance/",
  ".orchestrate/",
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

function validateProjection(relative, expectedTree) {
  const projection = readJson(relative);
  assert(projection.mode === "BYTE_EXACT", "projection_mode");
  assert(projection.source_tree_sha256 === expectedTree, "projection_tree_binding");
  assert(Array.isArray(projection.entries), "projection_entries_type");
  const destination = path.resolve(ROOT, String(projection.destination));
  assert(
    destination === ROOT || destination.startsWith(`${ROOT}${path.sep}`),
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
  assert(treeSha256(actualEntries) === expectedTree, "projection_target_tree");
}

function validateAntigravityProjection() {
  const agRoot = path.join(ROOT, "antigravity-plugin");
  assert(
    fs.readFileSync(path.join(agRoot, "VERSION"), "utf8") === "v0.2.1\n",
    "antigravity_version",
  );
  const projection = readJson("antigravity-plugin/projections/orchestrate-development.json");
  assert(projection.mode === "PORTABLE_SUBSET_BYTE_EXACT", "antigravity_projection_mode");
  assert(projection.source_tree_sha256 === CORE_TREE, "antigravity_source_tree");
  assert(
    projection.projected_tree_sha256 === ANTIGRAVITY_PORTABLE_TREE,
    "antigravity_portable_tree",
  );
  const destination = path.resolve(agRoot, String(projection.destination));
  assert(destination.startsWith(`${agRoot}${path.sep}`), "antigravity_destination_escape");
  const actualEntries = [];
  for (const entry of projection.entries) {
    const relativePath = String(entry.path);
    const target = path.resolve(destination, relativePath);
    assert(target.startsWith(`${destination}${path.sep}`), "antigravity_entry_escape");
    const data = fs.readFileSync(target);
    const actual = { path: relativePath, bytes: data.length, sha256: sha256(data) };
    assert(actual.bytes === entry.bytes, "antigravity_bytes");
    assert(actual.sha256 === entry.sha256, "antigravity_sha256");
    actualEntries.push(actual);
  }
  assert(treeSha256(actualEntries) === ANTIGRAVITY_PORTABLE_TREE, "antigravity_target_tree");
  const reconstructed = [
    ...actualEntries,
    ...projection.excluded_host_specific_entries.map((entry) => ({
      path: String(entry.path),
      bytes: Number(entry.bytes),
      sha256: String(entry.sha256),
    })),
  ];
  assert(treeSha256(reconstructed) === CORE_TREE, "antigravity_canonical_reconstruction");

  const matrix = readJson("antigravity-plugin/projections/capability-matrix.json");
  assert(matrix.canonical_source_tree_sha256 === CORE_TREE, "antigravity_matrix_canonical");
  assert(
    matrix.portable_skill_tree_sha256 === ANTIGRAVITY_PORTABLE_TREE,
    "antigravity_matrix_portable",
  );
}

function validateMarketplaceAndManifests() {
  const marketplace = readJson(".agents/plugins/marketplace.json");
  assert(marketplace.name === "orchestrate-suite", "marketplace_name");
  assert(marketplace.interface?.displayName === "Orchestrate Suite", "marketplace_display");
  assert(Array.isArray(marketplace.plugins), "marketplace_plugins_type");
  assert(marketplace.plugins.length === 2, "marketplace_plugin_count");
  const expected = [
    ["orchestrate-development", "./plugins/orchestrate-development"],
    ["orchestrate-compact-continuity", "./plugins/orchestrate-compact-continuity"],
  ];
  for (const [index, [name, source]] of expected.entries()) {
    const plugin = marketplace.plugins[index];
    assert(plugin.name === name, "marketplace_plugin_order");
    assert(plugin.source?.source === "local", "marketplace_source_type");
    assert(plugin.source?.path === source, "marketplace_source_path");
    assert(plugin.policy?.installation === "AVAILABLE", "marketplace_installation_policy");
    assert(plugin.policy?.authentication === "ON_INSTALL", "marketplace_auth_policy");
  }

  const manifests = [
    readJson("plugins/orchestrate-development/.codex-plugin/plugin.json"),
    readJson("plugins/orchestrate-compact-continuity/.codex-plugin/plugin.json"),
  ];
  assert(manifests[0].name === expected[0][0], "core_manifest_name");
  assert(manifests[0].version === "0.2.1", "core_manifest_version");
  assert(manifests[1].name === expected[1][0], "companion_manifest_name");
  assert(
    manifests[1].version === "0.2.1",
    "companion_manifest_version",
  );
  for (const manifest of manifests) {
    assert(manifest.author?.name === "Liamtitan", "manifest_author");
    assert(manifest.interface?.developerName === "Liamtitan", "manifest_developer");
  }
}

function validatePrivacy(files) {
  for (const relative of files) {
    const normalized = relative.toLowerCase();
    assert(
      !FORBIDDEN_PATH_PARTS.some((fragment) => normalized.includes(fragment)),
      "forbidden_path",
    );
    const text = fs.readFileSync(path.join(ROOT, relative), "utf8");
    for (const [category, pattern] of PRIVATE_PATTERNS.entries()) {
      assert(!pattern.test(text), category);
    }
  }
}

function main() {
  const files = listFiles(ROOT);
  assert(files.length === 57, "public_file_count");
  assert(sameSet(new Set(files), EXPECTED_FILES), "public_inventory");
  assert(fs.readFileSync(path.join(ROOT, "VERSION"), "utf8") === "v0.2.1\n", "suite_version");
  const license = fs.readFileSync(path.join(ROOT, "LICENSE"), "utf8");
  assert(license.startsWith("MIT License\n\nCopyright (c) 2026 Liamtitan\n"), "license_identity");
  validateMarketplaceAndManifests();
  validateProjection("projections/orchestrate-development.json", CORE_TREE);
  validateProjection("projections/orchestrate-compact-continuity.json", COMPANION_TREE);
  validateAntigravityProjection();
  validatePrivacy(files);
  process.stdout.write(
    `PUBLIC_RELEASE_BOUNDARY_PASS files=57 core=${CORE_TREE} companion=${COMPANION_TREE} antigravity=${ANTIGRAVITY_PORTABLE_TREE}\n`,
  );
}

try {
  main();
} catch (error) {
  const category = error instanceof Error ? error.message : "unknown";
  process.stderr.write(`PUBLIC_RELEASE_BOUNDARY_FAIL category=${category}\n`);
  process.exitCode = 1;
}
