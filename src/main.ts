#!/usr/bin/env node

import { exit } from "node:process";

import { readConfiguration, validateConfiguration, writeCore } from "./utils/utils.js";
import onnxToC from "./steps/onnx-to-c.js";
import cToVerilog from "./steps/c-to-verilog.js";


const configuration = readConfiguration();
if (typeof configuration === "string") {
    console.error(configuration);
    exit(1);
}

let validated = validateConfiguration(configuration);
let inputPath, cPath, outputPath, steps;
if (typeof validated === "string") {
    console.error(validated);
    exit(1);
}
[inputPath, cPath, outputPath, steps] = validated;

if (!configuration.parameters.steps) {
    console.error("Please specify one or more steps. Available options: onnx-to-c, c-to-verilog");
    exit(1);
}

if (steps.includes("onnx-to-c")) {
    const error = await onnxToC(inputPath, cPath, configuration);
    if (error) {
        console.error(error);
        exit(1);
    }
}

if (steps.includes("c-to-verilog")) {
    const error = cToVerilog(cPath, outputPath, configuration);
    if (error) {
        console.error(error);
        exit(1);
    }
}

writeCore(outputPath);
