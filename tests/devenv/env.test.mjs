/** ==============================================================
 * 🧪 Env layout tests
 * ---------------------------------------------------------------
 * Covers the `.envs/` parser, the doc-block and secret checks,
 * env:init token filling and idempotence, env:check on a sample
 * repo, and the built-in loader's precedence.
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  docProblems,
  fillTokens,
  isPlaceholder,
  parseEnvFile,
  secretProblem,
} from "../../.devenv/lib/env-lib.mjs";
import { loadEnv } from "../../.devenv/lib/load-env.mjs";
import { checkEnv } from "../../.devenv/tools/env/check.mjs";
import { initEnvFiles } from "../../.devenv/tools/env/init.mjs";

/**
 * Builds a documented entry.
 *
 * @param {string} key - Variable name.
 * @param {string} value - Its value.
 * @returns {string} The doc block and the assignment.
 */
function documented(key, value) {
  return [
    "# ╭────────────╮",
    `# │ 🔌 ${key} │`,
    "# ╰────────────╯",
    "# 📝 What:        x",
    "# ❗ Required:    yes",
    "# 🎛️ Values:      x",
    "# 🧷 Default:     x",
    "# ⭐ Recommended: x",
    "# 📘 Usage:       x",
    `${key}=${value}`,
    "",
  ].join("\n");
}

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "env-lib-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("env-lib", () => {
  it("parses entries with the comments above them", () => {
    const [entry] = parseEnvFile(documented("PORT", "4001"));
    expect(entry?.key).toBe("PORT");
    expect(entry?.value).toBe("4001");
    expect(entry && docProblems(entry)).toEqual([]);
    expect(parseEnvFile('A="x y"\n')[0]?.value).toBe("x y");
  });

  it("reports an incomplete doc block", () => {
    const [entry] = parseEnvFile("# 📝 What: x\nPORT=1\n");
    expect(entry && docProblems(entry).length).toBeGreaterThan(3);
  });

  it("tells placeholders from secrets", () => {
    expect(isPlaceholder("{{REDIS_PASSWORD}}")).toBe(true);
    expect(isPlaceholder("<bot token>")).toBe(true);
    expect(secretProblem({ key: "BOT_TOKEN", value: "" })).toBe(null);
    expect(secretProblem({ key: "BOT_TOKEN", value: "123" })).toMatch(/placeholder/);
    expect(secretProblem({ key: "NOTE", value: "a".repeat(64) })).toMatch(/secret/);
    expect(secretProblem({ key: "MONGO_URL", value: "mongodb://u:hunter2@h/db" })).toMatch(/URL/);
    expect(secretProblem({ key: "MONGO_URL", value: "mongodb://u:{{P}}@h/db" })).toBe(null);
    expect(secretProblem({ key: "PORT", value: "4001" })).toBe(null);
  });

  it("fills tokens URL-encoded and lists the unknown ones", () => {
    const out = fillTokens("A={{X}}\nB={{Y}}\n", { X: "p@ss/1" });
    expect(out.text).toBe("A=p%40ss%2F1\nB={{Y}}\n");
    expect(out.missing).toEqual(["Y"]);
  });
});

describe("env:init and env:check", () => {
  /**
   * Writes the five samples into the temp repo.
   *
   * @returns {void}
   */
  function writeSamples() {
    mkdirSync(path.join(root, ".envs"), { recursive: true });
    writeFileSync(path.join(root, ".gitignore"), ".envs/*\n!.envs/*.sample\n");
    writeFileSync(
      path.join(root, ".envs", ".env.sample"),
      documented("PORT", "4001") + documented("REDIS_PASSWORD", ""),
    );
    for (const name of ["local", "development.local", "test.local", "production.local"]) {
      writeFileSync(
        path.join(root, ".envs", `.env.${name}.sample`),
        documented("REDIS_PASSWORD", "{{REDIS_PASSWORD}}"),
      );
    }
    execFileSync("git", ["init", "-q", root]);
  }

  it("creates real files once and fills tokens", () => {
    writeSamples();
    const dataFile = path.join(root, "data.env");
    writeFileSync(dataFile, "REDIS_PASSWORD=s3cret\n");
    const first = initEnvFiles({ root, dataFile, dryRun: false });
    expect(first.created).toContain(".env.development.local");
    expect(first.missing).toEqual([]);
    expect(readFileSync(path.join(root, ".envs", ".env.development.local"), "utf8")).toContain(
      "REDIS_PASSWORD=s3cret",
    );
    const second = initEnvFiles({ root, dataFile, dryRun: false });
    expect(second.created).toEqual([]);
  });

  it("passes clean samples and real files, and fails unknown keys", () => {
    writeSamples();
    expect(checkEnv(root).errors).toEqual([]);
    initEnvFiles({ root, dataFile: path.join(root, "none.env"), dryRun: false });
    const after = checkEnv(root);
    expect(after.errors).toEqual([]);
    expect(after.warnings.length).toBeGreaterThan(0);
    writeFileSync(path.join(root, ".envs", ".env.local"), documented("NOPE", "1"));
    expect(checkEnv(root).errors.join("\n")).toMatch(/NOPE: not listed/);
  });

  it("fails when a sample is missing or not ignored correctly", () => {
    writeSamples();
    rmSync(path.join(root, ".envs", ".env.test.local.sample"));
    writeFileSync(path.join(root, ".gitignore"), "");
    const errors = checkEnv(root).errors.join("\n");
    expect(errors).toMatch(/\.env\.test\.local\.sample is missing/);
    expect(errors).toMatch(/not gitignored/);
  });
});

describe("loadEnv", () => {
  it("loads the NODE_ENV file first and never replaces a set value", () => {
    mkdirSync(path.join(root, ".envs"), { recursive: true });
    writeFileSync(path.join(root, ".envs", ".env.test.local"), "ENV_LIB_A=mode\nENV_LIB_B=mode\n");
    writeFileSync(path.join(root, ".envs", ".env.local"), "ENV_LIB_B=local\nENV_LIB_C=local\n");
    process.env.ENV_LIB_A = "shell";
    const before = process.env.NODE_ENV;
    process.env.NODE_ENV = "test";
    try {
      expect(loadEnv(root)).toEqual([".env.test.local", ".env.local"]);
      expect(process.env.ENV_LIB_A).toBe("shell");
      expect(process.env.ENV_LIB_B).toBe("mode");
      expect(process.env.ENV_LIB_C).toBe("local");
    } finally {
      process.env.NODE_ENV = before;
      delete process.env.ENV_LIB_A;
      delete process.env.ENV_LIB_B;
      delete process.env.ENV_LIB_C;
    }
  });
});
