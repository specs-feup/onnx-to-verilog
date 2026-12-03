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

console.log("Running Clava...");

const clavaResult = spawnSync("npx", [clava, "classic", join(root, "dist", "main.js"), "-p", inputFile], {
    stdio: "inherit"
});

if (clavaResult.error) throw clavaResult.error;
if (clavaResult.status !== 0) {
    console.warn("An error occured while running Clava");
    exit(1);
}

console.log("Running Bambu...");

const bambuPath = process.env.BAMBU_PATH;
if (bambuPath === undefined) {
    console.error("please install Bambu and set the BAMBU_PATH environment variable");
    exit(1);
}

const bambuResult = spawnSync(bambuPath, [
        basename(inputFile),
        `--top-fname=${"icrc1"}`,
        `--clock-period=${25}`,
        `--clock-name=${"clk"}`,
        "--disable-reg-init-value",
        "-v4"
    ], {
    stdio: "inherit"
});

if (bambuResult.error) throw bambuResult.error;
if (bambuResult.status !== 0) {
    console.warn("An error occured while running Bambu");
    exit(1);
}

console.log("Writing core...");

writeFileSync("out.core", stringify({
    "CAPI=2": null,
    name: "specs:c-to-verilog:output:1.0.0",
    filesets: {
      out: {
          files: ["icrc1.v", "panda_libtech.v"]
      }
    },
    targets: {
        default: {
            filesets: ["out"]
        }
    }
}, { nullStr: "" }));

console.log("Done");
