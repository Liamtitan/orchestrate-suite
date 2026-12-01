import { createHash } from "node:crypto";
import {
  closeSync,
  existsSync,
  fsyncSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readdirSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";


const CONTRACT = "orchestrate-compact-continuity/v1";
const DATA_FOLDER = "compact-continuity";
const MAX_STDIN_BYTES = 64 * 1024;
const MAX_ARTIFACT_BYTES = 64 * 1024;
const MAX_CONTEXT_CHARS = 1600;
const MAX_PATH_CHARS = 4096;
const MAX_TOKEN_CHARS = 256;
const MAX_POINTER_CHARS = 512;
const LOCK_ATTEMPTS = 50;
const LOCK_WAIT_MS = 10;
const LOCK_STALE_MS = 15_000;
const CAPSULE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_FUTURE_SKEW_MS = 60 * 1000;
const HEX_64 = /^[a-f0-9]{64}$/;
const SAFE_TOKEN = /^[A-Za-z0-9._:-]{1,256}$/;
const SAFE_POINTER_SEGMENT = /^[A-Za-z0-9._-]+$/;
const UNSAFE_UNICODE_CONTROL =
  /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/;
const SENSITIVE_PATTERNS = [
  /^sk-[A-Za-z0-9_-]{8,}$/i,
  /^(?:gh[pousr]|github_pat)_[A-Za-z0-9_]{8,}$/i,
  /^AKIA[A-Z0-9]{12,}$/,
  /(?:authorization|token|secret|password|cookie|credential)/i,
];
const COMMON_KEYS = new Set([
  "session_id",
  "cwd",
  "hook_event_name",
  "transcript_path",
  "permission_mode",
  "model",
]);
const EVENT_KEYS = {
  PreCompact: new Set(["trigger", "turn_id", "custom_instructions"]),
  SessionStart: new Set(["source", "model", "agent_type"]),
};


class HookInputError extends Error {}


function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}


function normalizeCwd(value) {
  const resolved = path.resolve(value).replaceAll("\\", "/").replace(/\/$/, "");
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}


function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}


function requireBoundedString(value, name, limit = MAX_TOKEN_CHARS) {
  if (typeof value !== "string" || value.length === 0 || value.length > limit) {
    throw new HookInputError(`${name}_INVALID`);
  }
  return value;
}


function validateOptionalStrings(input, names) {
  for (const name of names) {
    if (input[name] !== undefined) {
      requireBoundedString(input[name], name, MAX_PATH_CHARS);
    }
  }
}


function validateInput(input, mode) {
  if (!isPlainObject(input)) {
    throw new HookInputError("INPUT_NOT_OBJECT");
  }
  const expectedEvent = mode === "capture" ? "PreCompact" : "SessionStart";
  const allowed = new Set([...COMMON_KEYS, ...EVENT_KEYS[expectedEvent]]);
  if (Object.keys(input).some((key) => !allowed.has(key))) {
    throw new HookInputError("UNKNOWN_INPUT_FIELD");
  }
  requireBoundedString(input.session_id, "session_id");
  requireBoundedString(input.cwd, "cwd", MAX_PATH_CHARS);
  requireBoundedString(input.hook_event_name, "hook_event_name");
  validateOptionalStrings(input, [
    "transcript_path",
    "permission_mode",
    "custom_instructions",
    "model",
    "agent_type",
  ]);
  if (input.hook_event_name !== expectedEvent) {
    throw new HookInputError("EVENT_MISMATCH");
  }
  if (normalizeCwd(input.cwd) !== normalizeCwd(process.cwd())) {
    throw new HookInputError("CWD_MISMATCH");
  }
  if (mode === "capture") {
    if (!["manual", "auto"].includes(input.trigger)) {
      throw new HookInputError("TRIGGER_INVALID");
    }
    requireBoundedString(input.turn_id, "turn_id");
  } else if (input.source !== "compact") {
    throw new HookInputError("SOURCE_INVALID");
  }
  return input;
}


function readRegularText(filePath, limit = MAX_ARTIFACT_BYTES) {
  const information = lstatSync(filePath);
  if (!information.isFile() || information.isSymbolicLink()) {
    throw new Error("ARTIFACT_NOT_REGULAR");
  }
  if (information.size > limit) {
    throw new Error("ARTIFACT_TOO_LARGE");
  }
  return readFileSync(filePath, "utf8");
}


function regularFileExists(filePath) {
  if (!existsSync(filePath)) {
    return false;
  }
  const information = lstatSync(filePath);
  return information.isFile() && !information.isSymbolicLink();
}


function safeDirectoryExists(directoryPath) {
  if (!existsSync(directoryPath)) {
    return false;
  }
  const information = lstatSync(directoryPath);
  return information.isDirectory() && !information.isSymbolicLink();
}


function section(markdown, heading) {
  const lines = markdown.split(/\r?\n/);
  const marker = `## ${heading}`;
  const start = lines.findIndex((line) => line.trim() === marker);
  if (start < 0) {
    return "";
  }
  let end = lines.length;
  for (let index = start + 1; index < lines.length; index += 1) {
    if (/^##\s+/.test(lines[index])) {
      end = index;
      break;
    }
  }
  return lines.slice(start + 1, end).join("\n");
}


function tableRows(markdownSection) {
  return markdownSection
    .split(/\r?\n/)
    .filter((line) => line.trim().startsWith("|"))
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter(
      (row) =>
        row.length >= 2 &&
        !row.every((cell) => /^:?-{3,}:?$/.test(cell)) &&
        row[0].toLowerCase() !== "field",
    );
}


function stateFields(workMarkdown) {
  return Object.fromEntries(tableRows(section(workMarkdown, "State")).map((row) => [row[0], row[1]]));
}


function bulletValue(markdownSection, label) {
  const prefix = `- ${label}:`;
  const line = markdownSection
    .split(/\r?\n/)
    .find((candidate) => candidate.trim().startsWith(prefix));
  return line ? line.trim().slice(prefix.length).trim() : "";
}


function quotedField(markdown, label) {
  const prefix = `> ${label}:`;
  const line = markdown
    .split(/\r?\n/)
    .find((candidate) => candidate.trim().startsWith(prefix));
  return line ? line.trim().slice(prefix.length).trim() : "";
}


function safeToken(value) {
  return (
    typeof value === "string" &&
    SAFE_TOKEN.test(value) &&
    !SENSITIVE_PATTERNS.some((pattern) => pattern.test(value))
  )
    ? value
    : null;
}


function hasGitBoundary(directoryPath) {
  const dotGit = path.join(directoryPath, ".git");
  if (safeDirectoryExists(dotGit)) {
    return true;
  }
  if (!regularFileExists(dotGit)) {
    return false;
  }
  try {
    const marker = readRegularText(dotGit, 4096).trimStart();
    return marker.startsWith("gitdir:");
  } catch {
    return false;
  }
}


function findOrchestrateRoot(cwd) {
  const resolvedCwd = path.resolve(cwd);
  const directCandidate = path.join(resolvedCwd, ".orchestrate");
  if (safeDirectoryExists(directCandidate)) {
    return { projectRoot: resolvedCwd, orchestrateRoot: directCandidate };
  }
  if (hasGitBoundary(resolvedCwd)) {
    return null;
  }
  const ancestors = [];
  let cursor = resolvedCwd;
  let enclosingGitRoot = null;
  while (true) {
    const parent = path.dirname(cursor);
    if (parent === cursor) {
      break;
    }
    ancestors.push(parent);
    if (hasGitBoundary(parent)) {
      enclosingGitRoot = parent;
      break;
    }
    cursor = parent;
  }
  if (!enclosingGitRoot) {
    return null;
  }
  for (const candidateRoot of ancestors) {
    const candidate = path.join(candidateRoot, ".orchestrate");
    if (safeDirectoryExists(candidate)) {
      return { projectRoot: candidateRoot, orchestrateRoot: candidate };
    }
  }
  return null;
}


function within(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}


function validRelativePointer(value) {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > MAX_POINTER_CHARS ||
    value.startsWith("/") ||
    value.endsWith("/") ||
    value.includes("\\") ||
    UNSAFE_UNICODE_CONTROL.test(value) ||
    path.isAbsolute(value)
  ) {
    return false;
  }
  const segments = value.split("/");
  if (
    segments.some(
      (segment) =>
        segment.length === 0 ||
        segment === "." ||
        segment === ".." ||
        !SAFE_POINTER_SEGMENT.test(segment),
    )
  ) {
    return false;
  }
  return !SENSITIVE_PATTERNS.some((pattern) => pattern.test(value));
}


function safeTaskFile(taskRoot, relativeValue) {
  if (
    typeof relativeValue !== "string" ||
    relativeValue.length === 0 ||
    relativeValue.length > MAX_POINTER_CHARS ||
    path.isAbsolute(relativeValue)
  ) {
    return null;
  }
  const candidate = path.resolve(taskRoot, relativeValue);
  if (!within(taskRoot, candidate) || !regularFileExists(candidate)) {
    return null;
  }
  return candidate;
}


function pointerFrom(baseRoot, absolutePath) {
  if (!absolutePath || !regularFileExists(absolutePath) || !within(baseRoot, absolutePath)) {
    return null;
  }
  const pointer = path.relative(baseRoot, absolutePath).replaceAll("\\", "/");
  return validRelativePointer(pointer) ? pointer : null;
}


function evidencePointers(baseRoot, rawValue) {
  if (
    typeof rawValue !== "string" ||
    rawValue.length === 0 ||
    rawValue.length > MAX_POINTER_CHARS ||
    UNSAFE_UNICODE_CONTROL.test(rawValue) ||
    path.isAbsolute(rawValue)
  ) {
    return [];
  }
  const candidate = path.resolve(baseRoot, rawValue);
  const pointer = pointerFrom(baseRoot, candidate);
  return pointer ? [pointer] : [];
}


function discoverActiveTask(cwd) {
  const discovery = findOrchestrateRoot(cwd);
  if (!discovery) {
    return null;
  }
  const { projectRoot, orchestrateRoot } = discovery;
  const active = [];
  for (const entry of readdirSync(orchestrateRoot, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.isSymbolicLink()) {
      continue;
    }
    const taskRoot = path.join(orchestrateRoot, entry.name);
    if (!safeDirectoryExists(taskRoot)) {
      continue;
    }
    const workPath = path.join(taskRoot, "work.md");
    if (!regularFileExists(workPath)) {
      continue;
    }
    const workMarkdown = readRegularText(workPath);
    const state = stateFields(workMarkdown);
    if (state.Lifecycle === "active") {
      active.push({ taskRoot, workPath, workMarkdown, state });
    }
  }
  if (active.length === 0) {
    return null;
  }
  if (active.length !== 1) {
    throw new Error("ACTIVE_TASK_CARDINALITY");
  }

  const record = active[0];
  const activePlan = section(record.workMarkdown, "Active plan");
  const planPath = safeTaskFile(record.taskRoot, bulletValue(activePlan, "Plan"));
  const planMarkdown = planPath ? readRegularText(planPath) : "";
  const workRevision = safeToken(bulletValue(activePlan, "Plan revision"));
  const planRevision = safeToken(quotedField(planMarkdown, "Plan revision"));
  if (workRevision && planRevision && workRevision !== planRevision) {
    throw new Error("PLAN_REVISION_MISMATCH");
  }

  return {
    projectRoot,
    artifact_pointers: {
      problem: pointerFrom(projectRoot, path.join(record.taskRoot, "problem.md")),
      plan: pointerFrom(projectRoot, planPath),
      work: pointerFrom(projectRoot, record.workPath),
      handoff: pointerFrom(projectRoot, path.join(record.taskRoot, "handoff.md")),
    },
    plan_revision: planRevision || workRevision,
    base_identity: safeToken(quotedField(planMarkdown, "Base identity")),
    active_unit: safeToken(bulletValue(activePlan, "Active unit")),
    evidence_pointers: evidencePointers(projectRoot, record.state["Latest evidence"]),
  };
}


function requireSafeDirectory(directoryPath) {
  if (!safeDirectoryExists(directoryPath)) {
    throw new Error("UNSAFE_DATA_DIRECTORY");
  }
}


function storagePaths(input, projectRoot = input.cwd) {
  const rawPluginData = process.env.PLUGIN_DATA;
  if (!rawPluginData || !path.isAbsolute(rawPluginData)) {
    throw new Error("PLUGIN_DATA_UNAVAILABLE");
  }
  const pluginData = path.resolve(rawPluginData);
  mkdirSync(pluginData, { recursive: true, mode: 0o700 });
  requireSafeDirectory(pluginData);
  const sessionHash = sha256(input.session_id);
  const normalizedCwd = normalizeCwd(input.cwd);
  const normalizedRoot = normalizeCwd(projectRoot);
  const cwdIdentity =
    normalizedRoot === normalizedCwd
      ? normalizedCwd
      : `${normalizedCwd}\0${normalizedRoot}`;
  const cwdHash = sha256(cwdIdentity);
  const dataRoot = path.join(pluginData, DATA_FOLDER);
  const sessionRoot = path.join(dataRoot, sessionHash);
  const folder = path.join(sessionRoot, cwdHash);
  for (const directoryPath of [dataRoot, sessionRoot, folder]) {
    mkdirSync(directoryPath, { recursive: true, mode: 0o700 });
    requireSafeDirectory(directoryPath);
  }
  return {
    folder,
    capsule: path.join(folder, "capsule.json"),
    lock: path.join(folder, "capsule.lock"),
    sessionHash,
    cwdHash,
  };
}


function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}


function tryClearStaleLock(lockPath) {
  try {
    const information = lstatSync(lockPath);
    if (!information.isFile() || information.isSymbolicLink()) {
      return false;
    }
    if (Date.now() - information.mtimeMs <= LOCK_STALE_MS) {
      return false;
    }
    unlinkSync(lockPath);
    return true;
  } catch {
    return false;
  }
}


async function acquireLock(lockPath) {
  for (let attempt = 0; attempt < LOCK_ATTEMPTS; attempt += 1) {
    try {
      return openSync(lockPath, "wx", 0o600);
    } catch (error) {
      if (error?.code !== "EEXIST") {
        throw error;
      }
      if (tryClearStaleLock(lockPath)) {
        continue;
      }
      await wait(LOCK_WAIT_MS);
    }
  }
  throw new Error("LOCK_BUSY");
}


function validPointer(value) {
  return value === null || validRelativePointer(value);
}


function validateCapsule(capsule, paths) {
  if (!isPlainObject(capsule)) {
    throw new Error("CAPSULE_NOT_OBJECT");
  }
  const expectedKeys = [
    "contract",
    "session_hash",
    "cwd_hash",
    "captured_at",
    "event_key",
    "trigger",
    "artifact_pointers",
    "plan_revision",
    "base_identity",
    "active_unit",
    "evidence_pointers",
    "reconciliation_required",
  ];
  if (
    Object.keys(capsule).length !== expectedKeys.length ||
    expectedKeys.some((key) => !Object.hasOwn(capsule, key))
  ) {
    throw new Error("CAPSULE_SCHEMA");
  }
  if (
    capsule.contract !== CONTRACT ||
    capsule.session_hash !== paths.sessionHash ||
    capsule.cwd_hash !== paths.cwdHash ||
    !HEX_64.test(capsule.session_hash) ||
    !HEX_64.test(capsule.cwd_hash) ||
    !HEX_64.test(capsule.event_key) ||
    !["manual", "auto"].includes(capsule.trigger) ||
    capsule.reconciliation_required !== true
  ) {
    throw new Error("CAPSULE_IDENTITY");
  }
  if (!isPlainObject(capsule.artifact_pointers)) {
    throw new Error("CAPSULE_POINTERS");
  }
  const pointerKeys = ["problem", "plan", "work", "handoff"];
  if (
    Object.keys(capsule.artifact_pointers).length !== pointerKeys.length ||
    pointerKeys.some(
      (key) =>
        !Object.hasOwn(capsule.artifact_pointers, key) ||
        !validPointer(capsule.artifact_pointers[key]),
    )
  ) {
    throw new Error("CAPSULE_POINTERS");
  }
  if (
    ![capsule.plan_revision, capsule.base_identity, capsule.active_unit].every(
      (value) => value === null || safeToken(value) === value,
    ) ||
    !Array.isArray(capsule.evidence_pointers) ||
    capsule.evidence_pointers.length > 4 ||
    !capsule.evidence_pointers.every(validRelativePointer)
  ) {
    throw new Error("CAPSULE_VALUES");
  }
  const capturedAtMs =
    typeof capsule.captured_at === "string" ? Date.parse(capsule.captured_at) : Number.NaN;
  const nowMs = Date.now();
  if (
    !Number.isFinite(capturedAtMs) ||
    capturedAtMs > nowMs + MAX_FUTURE_SKEW_MS ||
    nowMs - capturedAtMs > CAPSULE_MAX_AGE_MS
  ) {
    throw new Error("CAPSULE_TIME");
  }
  return capsule;
}


function atomicWriteCapsule(capsulePath, payload) {
  const temporary = `${capsulePath}.${process.pid}.${Date.now()}.tmp`;
  let descriptor = null;
  try {
    descriptor = openSync(temporary, "wx", 0o600);
    writeFileSync(descriptor, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
    fsyncSync(descriptor);
    closeSync(descriptor);
    descriptor = null;
    renameSync(temporary, capsulePath);
  } finally {
    if (descriptor !== null) {
      closeSync(descriptor);
    }
    if (existsSync(temporary)) {
      unlinkSync(temporary);
    }
  }
}


function output(value) {
  process.stdout.write(`${JSON.stringify(value)}\n`);
}


function warning(code) {
  const safeCode = SAFE_TOKEN.test(code) ? code : "ADAPTER_FAILURE";
  return {
    continue: true,
    systemMessage: `Orchestrate compact continuity: ${safeCode}; continue fail-open and re-observe live repository state before mutation.`,
  };
}


async function capture(input) {
  const task = discoverActiveTask(input.cwd);
  if (!task) {
    return { continue: true };
  }
  const paths = storagePaths(input, task.projectRoot);
  const lockDescriptor = await acquireLock(paths.lock);
  try {
    const eventKey = sha256(`${input.turn_id}\0${input.trigger}`);
    if (regularFileExists(paths.capsule)) {
      try {
        const existing = validateCapsule(
          JSON.parse(readRegularText(paths.capsule)),
          paths,
        );
        if (existing.event_key === eventKey) {
          return { continue: true };
        }
      } catch {
        // Replace an invalid capsule only after rebuilding a complete bounded payload.
      }
    }
    const payload = {
      contract: CONTRACT,
      session_hash: paths.sessionHash,
      cwd_hash: paths.cwdHash,
      captured_at: new Date().toISOString(),
      event_key: eventKey,
      trigger: input.trigger,
      artifact_pointers: task.artifact_pointers,
      plan_revision: task.plan_revision,
      base_identity: task.base_identity,
      active_unit: task.active_unit,
      evidence_pointers: task.evidence_pointers,
      reconciliation_required: true,
    };
    validateCapsule(payload, paths);
    atomicWriteCapsule(paths.capsule, payload);
    return { continue: true };
  } finally {
    closeSync(lockDescriptor);
    if (existsSync(paths.lock)) {
      unlinkSync(paths.lock);
    }
  }
}


function contextFor(capsule, liveTask) {
  const stale =
    capsule.plan_revision !== liveTask.plan_revision ||
    capsule.base_identity !== liveTask.base_identity ||
    capsule.active_unit !== liveTask.active_unit;
  const pointers = capsule.artifact_pointers;
  const lines = [
    "Orchestrate compact continuity hint; this capsule is not authority or current truth.",
    `artifact_problem=${pointers.problem ?? "none"}`,
    `artifact_plan=${pointers.plan ?? "none"}`,
    `artifact_work=${pointers.work ?? "none"}`,
    `artifact_handoff=${pointers.handoff ?? "none"}`,
    `captured_plan_revision=${capsule.plan_revision ?? "none"}`,
    `live_plan_revision=${liveTask.plan_revision ?? "none"}`,
    `active_unit=${liveTask.active_unit ?? "none"}`,
    `evidence_pointers=${liveTask.evidence_pointers.join(",") || "none"}`,
    `freshness=${stale ? "stale" : "fresh"}`,
    "reconciliation_required=true",
    "Before any mutation, re-observe the live repository and authoritative task artifacts; reconcile this hint with current evidence and authority.",
  ];
  return lines.join("\n").slice(0, MAX_CONTEXT_CHARS);
}


function rehydrate(input) {
  const task = discoverActiveTask(input.cwd);
  if (!task) {
    return { continue: true };
  }
  const paths = storagePaths(input, task.projectRoot);
  if (!regularFileExists(paths.capsule)) {
    return warning("CAPSULE_MISSING");
  }
  let capsule;
  try {
    capsule = validateCapsule(JSON.parse(readRegularText(paths.capsule)), paths);
  } catch {
    return warning("CAPSULE_INVALID");
  }
  return {
    continue: true,
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: contextFor(capsule, task),
    },
  };
}


async function readInput() {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of process.stdin) {
    bytes += chunk.length;
    if (bytes > MAX_STDIN_BYTES) {
      throw new HookInputError("INPUT_TOO_LARGE");
    }
    chunks.push(chunk);
  }
  if (bytes === 0) {
    throw new HookInputError("INPUT_EMPTY");
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}


async function main() {
  const mode = process.argv[2];
  if (!["capture", "rehydrate"].includes(mode)) {
    output(warning("MODE_INVALID"));
    return;
  }
  try {
    const input = validateInput(await readInput(), mode);
    output(mode === "capture" ? await capture(input) : rehydrate(input));
  } catch (error) {
    output(warning(error instanceof HookInputError ? error.message : "ADAPTER_FAILURE"));
  }
}


await main();
