#!/usr/bin/env node

import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { parse, stringify } from "yaml";
import { spawnSync } from "node:child_process";
import { exit } from "node:process";

import { argumentList } from "./utils.js";
import { transformModel, Recipes } from "@specs-feup/onnx-flow";


// The argument list must contain one and only one Yaml file which configures
// the behavior of the program. This file follows the format specified by
// FuseSoC for generators.

const yamlFiles = process.argv.filter(path => path.endsWith(".yml"));
if (yamlFiles.length != 1) {
    console.error("Please provide one Yaml file as argument");
    exit(1);
}
console.log(readFileSync(yamlFiles[0], "utf-8"));
const configuration = parse(readFileSync(yamlFiles[0], "utf-8"));
const inputModel = join(configuration.files_root, configuration.parameters.src);
const transformedModel = "model.onnx";
const cModel = "model.c";


// The first pass transforms the ONNX file with ONNX-flow

try {
    await transformModel(inputModel, transformedModel, [
    new Recipes.canonicalization.Softmax()
]);
} catch (error) {
    console.error("ONNX Transformation error:", error);
}


// The second pass compiles the ONNX file into a C file, using ONNX2C. The
// environment variable BAMBU_PATH must be set and pointing to the Bambu
// executable to use.

const onnx2cPath = process.env.ONNX2C_PATH;
if (onnx2cPath === undefined) {
    console.error("please install onnx2c and set the ONNX2C_PATH environment variable");
    exit(1);
}

const onnx2cResult = spawnSync(onnx2cPath, [transformedModel]);

if (onnx2cResult.error) throw onnx2cResult.error;
if (onnx2cResult.status !== 0) {
    console.error("An error occured while running Bambu");
    exit(1);
}

writeFileSync("model.c", onnx2cResult.stdout);


// The third pass transformes the C code in-place. Clava does not provide an API
// that can be called. Instead, we have to run the clava command with a JS file
// to be executed by Clava itself (main.ts). The following lines find the paths
// to the required components.

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const clava = join(root, "node_modules", ".bin", "clava");
const injected = join(root, "dist", "main.js");

console.log("Running Clava...");
// Clava will write the resulting C file to the current working directory
const clavaResult = spawnSync(clava, ["classic", injected, "-p", cModel], {
    stdio: "inherit"
});

if (clavaResult.error) throw clavaResult.error;
if (clavaResult.status !== 0) {
    console.error("An error occured while running Clava");
    exit(1);
}


// The environment variable BAMBU_PATH must be set and pointing to the Bambu
// executable to use.

console.log("Running Bambu...");

const bambuPath = process.env.BAMBU_PATH;
if (bambuPath === undefined) {
    console.error("please install Bambu and set the BAMBU_PATH environment variable");
    exit(1);
}

const bambuResult = spawnSync(bambuPath, [
        cModel,
        '-lm',
        ...argumentList(configuration.parameters.bambu_arguments ?? [])
    ], {
    stdio: "inherit"
});

if (bambuResult.error) throw bambuResult.error;
if (bambuResult.status !== 0) {
    console.error("An error occured while running Bambu");
    exit(1);
}

// Finally, we have to produce a core file which specifies which Bambu output
// files to include in the final design. This Yaml file follows the standard
// format for FuseSoC cores.

console.log("Writing core...");
writeFileSync("out.core", stringify({
    "CAPI=2": null,
    name: "specs:onnx-to-verilog:output:1.0.0",
    filesets: {
        out: {
              files: ["entry.v", "panda_libtech.v"]
        }
    },
    targets: {
        default: {
            filesets: ["out"]
        }
    }
}, { nullStr: "" }));

console.log("Done.");
