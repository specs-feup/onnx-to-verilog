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


const inputModel = join(configuration.files_root, configuration.parameters.src);
const cModel = "model.c";

let error = await onnxToC(inputModel, cModel, configuration);
if (error) {
    console.error(error);
    exit(1);
}

error = cToVerilog(cModel, configuration);
if (error) {
    console.error(error);
    exit(1);
}

writeCore();
