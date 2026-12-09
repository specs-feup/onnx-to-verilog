#!/usr/bin/env node

import { readConfiguration, validateConfiguration, writeCore } from "./utils/utils.js";
import onnxToC from "./steps/onnx-to-c.js";
import cToVerilog from "./steps/c-to-verilog.js";

const configuration = readConfiguration();
const [inputPath, cPath, outputPath, steps] = validateConfiguration(configuration);

if (steps.includes("onnx-to-c")) await onnxToC(inputPath, cPath, configuration);
if (steps.includes("c-to-verilog")) await cToVerilog(cPath, outputPath, configuration);

writeCore(outputPath);
