#!/usr/bin/env node

import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import { join, basename, dirname, resolve } from "node:path";
import { parse, stringify } from "yaml";
import { spawnSync } from "node:child_process";
import { exit } from "node:process";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");   // adjust to wherever the project root is relative to this file
const clava = join(root, "node_modules", ".bin", "clava");

const configurationFile = process.argv[3];
const configuration = parse(readFileSync(configurationFile, "utf-8"));

const inputFile = join(configuration.files_root, configuration.parameters.src);

spawnSync("npx", [clava, "classic", join(root, "dist", "main.js"), "-p", inputFile], {
  stdio: "inherit"
});

const bambuPath = process.env.BAMBU_PATH;
if (bambuPath === undefined) {
  console.error("please install Bambu and set the BAMBU_PATH environment variable");
    exit(1);
}

spawnSync(bambuPath, [
        basename(inputFile),
        `--top-fname=${"icrc1"}`,
        `--clock-period=${25}`,
        `--clock-name=${"clk"}`,
        "--disable-reg-init-value",
        "-v4"
    ], {
    stdio: "inherit"
});

writeFileSync("out.core", stringify({
  "CAPI=2": null,
  name: "me:demo:append-add_line:0.1.0",
  filesets: {out: {files: ["icrc1.v", "panda_libtech.v"]}},
  targets: {default: {filesets: ["out"]}}
}, { nullStr: "" }));
