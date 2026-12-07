#!/usr/bin/env node

import { join } from "node:path";
import { exit } from "node:process";

import { readConfiguration, writeCore } from "./utils/utils.js";
import onnxToC from "./steps/onnx-to-c.js";
import cToVerilog from "./steps/c-to-verilog.js";


const configuration = readConfiguration();
if (typeof configuration === "string") {
    console.error(configuration);
    exit(1);
}

const inputPath = join(configuration.files_root, configuration.parameters.src);
const cPath = "model.c";
const outputPath = "model.v";

let error = await onnxToC(inputPath, cPath, configuration);
if (error) {
    console.error(error);
    exit(1);
}

error = cToVerilog(cPath, outputPath, configuration);
if (error) {
    console.error(error);
    exit(1);
}

writeCore(outputPath);
