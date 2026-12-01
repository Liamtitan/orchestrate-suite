#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function compareUtf8(left, right) {
  return Buffer.compare(Buffer.from(left, "utf8"), Buffer.from(right, "utf8"));
}

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function treeSha256(entries) {
  const records = [...entries]
    .sort((left, right) => compareUtf8(left.path, right.path))
    .map((entry) => `${entry.path}\0${entry.bytes}\0${entry.sha256}\n`);
  return sha256(Buffer.from(records.join(""), "utf8"));
}

function listFilesSafe(root) {
  const files = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const target = path.join(directory, entry.name);
      const stat = fs.lstatSync(target);
      if (stat.isSymbolicLink()) {
        throw new Error("symlink_detected");
      }
      if (stat.isDirectory()) {
        visit(target);
      } else if (stat.isFile()) {
        files.push(toPosix(path.relative(root, target)));
      }
    }
  };
  visit(root);
  return files.sort(compareUtf8);
}

function parseArgs(argv) {
  const options = {
    json: false,
    strict: false,
    help: false,
    home: process.env.ORCHESTRATE_DOCTOR_HOME || os.homedir(),
    workspace: null,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") {
      options.json = true;
    } else if (arg === "--strict") {
      options.strict = true;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--home") {
      const next = argv[index + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("missing_home_argument");
      }
      options.home = path.resolve(next);
      index += 1;
    } else if (arg === "--workspace") {
      const next = argv[index + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("missing_workspace_argument");
      }
      options.workspace = path.resolve(next);
      index += 1;
    } else {
      throw new Error(`unknown_argument:${arg}`);
    }
  }
  return options;
}

function readJsonFile(targetPath) {
  return JSON.parse(fs.readFileSync(targetPath, "utf8"));
}

function inspectSourceBundle() {
  const versionRaw = fs.readFileSync(path.join(ROOT, "VERSION"), "utf8").trim();
  const pluginVersion = versionRaw.replace(/^v/, "");
  const projection = readJsonFile(path.join(ROOT, "projections/orchestrate-development.json"));
  const matrix = readJsonFile(path.join(ROOT, "projections/capability-matrix.json"));
  const skillRoot = path.resolve(ROOT, String(projection.destination));
  const files = listFilesSafe(skillRoot);

  const actualEntries = files.map((relativePath) => {
    const raw = fs.readFileSync(path.join(skillRoot, relativePath));
    return {
      path: relativePath,
      bytes: raw.length,
      sha256: sha256(raw),
    };
  });
  const actualPortableTree = treeSha256(actualEntries);
  const reconstructedCanonical = treeSha256([
    ...actualEntries,
    ...projection.excluded_host_specific_entries.map((entry) => ({
      path: String(entry.path),
      bytes: Number(entry.bytes),
      sha256: String(entry.sha256),
    })),
  ]);

  if (
    projection.source_version !== versionRaw ||
    projection.plugin_version !== pluginVersion ||
    actualPortableTree !== projection.projected_tree_sha256 ||
    reconstructedCanonical !== projection.source_tree_sha256 ||
    matrix.source_version !== versionRaw ||
    matrix.plugin_version !== pluginVersion ||
    matrix.portable_skill_tree_sha256 !== projection.projected_tree_sha256 ||
    matrix.canonical_source_tree_sha256 !== projection.source_tree_sha256
  ) {
    throw new Error("corrupt_source_bundle");
  }

  return {
    sourceVersion: versionRaw,
    pluginVersion,
    projection,
    matrix,
    expectedByPath: new Map(
      projection.entries.map((entry) => [String(entry.path), entry]),
    ),
  };
}

function inspectInstalledPlugin(homeDir, bundle) {
  const installRoot = path.join(
    homeDir,
    ".gemini",
    "config",
    "plugins",
    "orchestrate-development",
  );
  const logicalLocation = "~/.gemini/config/plugins/orchestrate-development";
  if (!fs.existsSync(installRoot)) {
    return {
      location: logicalLocation,
      state: "NOT_INSTALLED",
      enabled: false,
      installed_version: null,
      installed_skill_tree_sha256: null,
      drift_details: [],
    };
  }

  const stat = fs.lstatSync(installRoot);
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    return {
      location: logicalLocation,
      state: "INSTALLED_DRIFTED",
      enabled: false,
      installed_version: null,
      installed_skill_tree_sha256: null,
      drift_details: ["plugin_root_not_regular_directory"],
    };
  }

  const driftDetails = [];
  let installedVersion = null;
  let enabled = true;
  const manifestPath = path.join(installRoot, "plugin.json");
  if (!fs.existsSync(manifestPath) || !fs.lstatSync(manifestPath).isFile()) {
    driftDetails.push("manifest_missing");
    enabled = false;
  } else {
    try {
      const manifest = readJsonFile(manifestPath);
      installedVersion = typeof manifest.version === "string" ? manifest.version : null;
      enabled = manifest.disabled !== true;
      if (manifest.name !== "orchestrate-development") {
        driftDetails.push("manifest_name_mismatch");
      }
      if (installedVersion !== bundle.pluginVersion) {
        driftDetails.push(`version_mismatch:${installedVersion ?? "unknown"}`);
      }
    } catch {
      driftDetails.push("manifest_invalid_json");
      enabled = false;
    }
  }

  const skillRoot = path.join(installRoot, "skills", "orchestrate-development");
  let installedSkillTree = null;
  if (!fs.existsSync(skillRoot) || !fs.lstatSync(skillRoot).isDirectory()) {
    driftDetails.push("skill_directory_missing");
  } else {
    try {
      const actualFiles = listFilesSafe(skillRoot);
      const actualSet = new Set(actualFiles);
      for (const expectedPath of bundle.expectedByPath.keys()) {
        if (!actualSet.has(expectedPath)) {
          driftDetails.push(`missing_file:${expectedPath}`);
        }
      }
      const entries = [];
      for (const relativePath of actualFiles) {
        const raw = fs.readFileSync(path.join(skillRoot, relativePath));
        const fileHash = sha256(raw);
        entries.push({ path: relativePath, bytes: raw.length, sha256: fileHash });
        const expected = bundle.expectedByPath.get(relativePath);
        if (!expected) {
          driftDetails.push(`extra_file:${relativePath}`);
        } else if (expected.sha256 !== fileHash || expected.bytes !== raw.length) {
          driftDetails.push(`modified_file:${relativePath}`);
        }
      }
      installedSkillTree = treeSha256(entries);
      if (
        driftDetails.length === 0 &&
        installedSkillTree !== bundle.projection.projected_tree_sha256
      ) {
        driftDetails.push("skill_tree_hash_mismatch");
      }
    } catch (error) {
      const code = error instanceof Error ? error.message : "scan_failed";
      driftDetails.push(`skill_scan_error:${code}`);
    }
  }

  return {
    location: logicalLocation,
    state: driftDetails.length === 0 ? "INSTALLED_IN_SYNC" : "INSTALLED_DRIFTED",
    enabled,
    installed_version: installedVersion,
    installed_skill_tree_sha256: installedSkillTree,
    drift_details: driftDetails,
  };
}

function scanSkillDirectory(dirPath, scopeLabel, signatures, competingOut, duplicateSelfOut) {
  if (!fs.existsSync(dirPath)) {
    return;
  }
  const dirStat = fs.lstatSync(dirPath);
  if (dirStat.isSymbolicLink() || !dirStat.isDirectory()) {
    return;
  }
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }
    const normalized = entry.name.toLowerCase();
    if (normalized === "orchestrate-development") {
      duplicateSelfOut.push({ skill: entry.name, scope: `${scopeLabel}/${entry.name}` });
    } else if (signatures.has(normalized)) {
      competingOut.push({ skill: entry.name, scope: `${scopeLabel}/${entry.name}` });
    }
  }
}

function inspectConflicts(homeDir, workspaceDir, matrix) {
  const signatures = new Set(
    matrix.competing_orchestrator_signatures.map((item) => String(item).toLowerCase()),
  );
  const competingCoordinators = [];
  const duplicateSelfSkills = [];
  const ruleZeroWarnings = [];

  scanSkillDirectory(
    path.join(homeDir, ".gemini", "antigravity", "skills"),
    "~/.gemini/antigravity/skills",
    signatures,
    competingCoordinators,
    duplicateSelfSkills,
  );
  scanSkillDirectory(
    path.join(homeDir, ".agents", "skills"),
    "~/.agents/skills",
    signatures,
    competingCoordinators,
    duplicateSelfSkills,
  );

  const pluginsRoot = path.join(homeDir, ".gemini", "config", "plugins");
  if (fs.existsSync(pluginsRoot) && fs.lstatSync(pluginsRoot).isDirectory()) {
    for (const pluginEntry of fs.readdirSync(pluginsRoot, { withFileTypes: true })) {
      if (!pluginEntry.isDirectory() || pluginEntry.name === "orchestrate-development") {
        continue;
      }
      const siblingRoot = path.join(pluginsRoot, pluginEntry.name);
      const siblingManifestPath = path.join(siblingRoot, "plugin.json");
      let siblingEnabled = true;
      if (fs.existsSync(siblingManifestPath) && fs.lstatSync(siblingManifestPath).isFile()) {
        try {
          const siblingManifest = readJsonFile(siblingManifestPath);
          siblingEnabled = siblingManifest.disabled !== true;
        } catch {
          siblingEnabled = false;
        }
      }
      if (siblingEnabled) {
        scanSkillDirectory(
          path.join(siblingRoot, "skills"),
          `~/.gemini/config/plugins/${pluginEntry.name}/skills`,
          signatures,
          competingCoordinators,
          duplicateSelfSkills,
        );
      }
    }
  }

  if (workspaceDir && fs.existsSync(workspaceDir) && fs.lstatSync(workspaceDir).isDirectory()) {
    scanSkillDirectory(
      path.join(workspaceDir, ".agents", "skills"),
      "<workspace>/.agents/skills",
      signatures,
      competingCoordinators,
      duplicateSelfSkills,
    );
    scanSkillDirectory(
      path.join(workspaceDir, ".agent", "skills"),
      "<workspace>/.agent/skills",
      signatures,
      competingCoordinators,
      duplicateSelfSkills,
    );

    const isSelfDevRepo =
      fs.existsSync(path.join(workspaceDir, "package", "orchestrate-development", "SKILL.md")) &&
      fs.existsSync(path.join(workspaceDir, "STATUS.md"));
    const workspacePluginsJson = path.join(workspaceDir, ".agents", "plugins.json");
    if (isSelfDevRepo && fs.existsSync(workspacePluginsJson)) {
      ruleZeroWarnings.push("RULE_ZERO_SELF_REGISTRATION_AT_DEV_REPO");
    }
  }

  return {
    competing_coordinators: competingCoordinators,
    duplicate_self_skills: duplicateSelfSkills,
    rule_zero_warnings: ruleZeroWarnings,
  };
}

function summarizeCapabilities(matrix) {
  const counts = {};
  for (const status of matrix.allowed_statuses) {
    counts[status] = 0;
  }
  const lossy = [];
  const unverified = [];
  for (const capability of matrix.capabilities) {
    const agStatus = capability.antigravity.status;
    counts[agStatus] = (counts[agStatus] ?? 0) + 1;
    if (agStatus === "LOSSY") {
      lossy.push({ id: capability.id, note: capability.operator_note });
    } else if (agStatus === "UNVERIFIED") {
      unverified.push({ id: capability.id, note: capability.operator_note });
    }
  }
  return {
    target_host: "antigravity",
    status_counts: counts,
    lossy_capabilities: lossy,
    unverified_capabilities: unverified,
  };
}

function formatTextReport(report) {
  const lines = [
    `PROJECTION_DOCTOR status=${report.overall_status} mode=REPORT_ONLY version=${report.source_bundle.source_version}`,
    `source_bundle: PASS portable=${report.source_bundle.portable_skill_tree_sha256} canonical=${report.source_bundle.canonical_source_tree_sha256}`,
    `installed_plugin (${report.installed_plugin.location}): ${report.installed_plugin.state} enabled=${report.installed_plugin.enabled}`,
  ];
  if (report.installed_plugin.drift_details.length > 0) {
    lines.push(`  drift: ${report.installed_plugin.drift_details.join(", ")}`);
  }
  lines.push(
    `conflicts: competing=${report.conflicts.competing_coordinators.length} duplicate_self=${report.conflicts.duplicate_self_skills.length} rule_zero=${report.conflicts.rule_zero_warnings.length}`,
  );
  for (const item of report.conflicts.competing_coordinators) {
    lines.push(`  competing_coordinator: ${item.skill} (${item.scope})`);
  }
  for (const item of report.conflicts.duplicate_self_skills) {
    lines.push(`  duplicate_self_skill: ${item.skill} (${item.scope})`);
  }
  for (const warning of report.conflicts.rule_zero_warnings) {
    lines.push(`  rule_zero_warning: ${warning}`);
  }
  const counts = Object.entries(report.capability_summary.status_counts)
    .map(([key, count]) => `${key}=${count}`)
    .join(" ");
  lines.push(`antigravity_capabilities: ${counts}`);
  for (const item of report.capability_summary.lossy_capabilities) {
    lines.push(`  lossy (${item.id}): ${item.note}`);
  }
  for (const item of report.capability_summary.unverified_capabilities) {
    lines.push(`  unverified (${item.id}): ${item.note}`);
  }
  return `${lines.join("\n")}\n`;
}

function printHelp() {
  process.stdout.write(
    [
      "Usage: node scripts/projection-doctor.mjs [--json] [--strict] [--home <dir>] [--workspace <dir>]",
      "Report-only projection and host-environment inspector for Orchestrate Development on Antigravity.",
      "",
    ].join("\n"),
  );
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const bundle = inspectSourceBundle();
  const installedPlugin = inspectInstalledPlugin(options.home, bundle);
  const conflicts = inspectConflicts(options.home, options.workspace, bundle.matrix);
  const capabilitySummary = summarizeCapabilities(bundle.matrix);

  const hasAttention =
    installedPlugin.state === "INSTALLED_DRIFTED" ||
    conflicts.competing_coordinators.length > 0 ||
    conflicts.duplicate_self_skills.length > 0 ||
    conflicts.rule_zero_warnings.length > 0;

  const overallStatus = hasAttention
    ? "ATTENTION_REQUIRED"
    : installedPlugin.state === "INSTALLED_IN_SYNC"
      ? "READY_IN_SYNC"
      : "SOURCE_ONLY_READY";

  const report = {
    format: "orchestrate-development/projection-doctor-report/v1",
    mode: "REPORT_ONLY_NO_MUTATION",
    overall_status: overallStatus,
    source_bundle: {
      status: "PASS",
      source_version: bundle.sourceVersion,
      plugin_version: bundle.pluginVersion,
      portable_skill_tree_sha256: bundle.projection.projected_tree_sha256,
      canonical_source_tree_sha256: bundle.projection.source_tree_sha256,
    },
    installed_plugin: installedPlugin,
    conflicts,
    capability_summary: capabilitySummary,
  };

  if (options.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } else {
    process.stdout.write(formatTextReport(report));
  }

  if (options.strict && overallStatus === "ATTENTION_REQUIRED") {
    process.exitCode = 2;
  }
}

try {
  main();
} catch (error) {
  const reason = error instanceof Error ? error.message : "doctor_failed";
  process.stderr.write(`PROJECTION_DOCTOR_ERROR reason=${reason}\n`);
  process.exitCode = 1;
}
