#!/usr/bin/env node

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { stringify } from "yaml";
import { exit } from "node:process";

import { readConfiguration, writeCore } from "./utils/utils.js";
import onnxToC from "./steps/onnx-to-c.js";
import cToVerilog from "./steps/c-to-verilog.js";


const configuration = readConfiguration();
if (configuration == null) {
    console.error("Please provide one Yaml file as argument");
    exit(1);
}


const inputModel = join(configuration.files_root, configuration.parameters.src);
const cModel = "model.c";

await onnxToC(inputModel, cModel, configuration);
cToVerilog(cModel, configuration);

writeCore();
