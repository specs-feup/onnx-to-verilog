import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { parse, stringify } from "yaml";

type Step = "onnx-to-c" | "c-to-verilog";

function readConfiguration() {
    // The argument list must contain one and only one Yaml file which configures
    // the behavior of the program. This file follows the format specified by
    // FuseSoC for generators.

    const yamlFiles = process.argv.filter(path => path.endsWith(".yml"));
    if (yamlFiles.length != 1) throw new Error("Please provide one Yaml file as argument");

    return parse(readFileSync(yamlFiles[0], "utf-8"));
}

function validateConfiguration(configuration: any): [string, string, string, Step[]] {
    if (!configuration.files_root || typeof configuration.files_root !== "string") {
        throw new Error("Please specify provide files_root in the configuration");
    }

    if (!configuration.parameters.input || typeof configuration.parameters.input !== "string") {
        throw new Error("Please indicate the input file in the configuration");
    }

    if (!configuration.parameters.output || typeof configuration.parameters.output !== "string") {
        throw new Error("Please indicate the output file in the configuration");
    }

    const inputPath = join(configuration.files_root, configuration.parameters.input);
    const outputPath = configuration.parameters.output;

    if (!configuration.parameters.steps) {
        throw new Error("Please specify one or more steps. Available options: onnx-to-c, c-to-verilog");
    }

    const steps = validateSteps(configuration.parameters.steps);
    if (typeof steps === "string") return steps;

    if (steps.length == 1) {
        if (steps[0] == "onnx-to-c") return [inputPath, outputPath, outputPath, steps];
        else return ["", inputPath, outputPath, steps];
    } else {
        return [inputPath, "model.c", outputPath, steps];
    }
}

function validateSteps(steps: any): Step[] {
    if (!Array.isArray(steps)) throw new Error("Steps must be an array");

    const valida = steps.length === 1 && steps[0] == "onnx-to-c";
    const validb = steps.length === 1 && steps[0] == "c-to-verilog";
    const validc = steps.length === 2 && steps[0] == "onnx-to-c" && steps[1] == "c-to-verilog";

    if (valida || validb || validc) return steps;
    throw new Error("Invalid step configuration. Valid steps: onnx-to-c, c-to-verilog");
}

function writeCore(outputPath: string) {
    // Finally, we have to produce a core file which specifies which Bambu output
    // files to include in the final design. This Yaml file follows the standard
    // format for FuseSoC cores.

    console.log("Writing core...");
    writeFileSync("out.core", stringify({
        "CAPI=2": null,
        name: "specs:onnx-to-verilog:output:1.0.0",
        filesets: {
            out: {
                  files: [outputPath]
            }
        },
        targets: {
            default: {
                filesets: ["out"]
            }
        }
    }, { nullStr: "" }));

    console.log("Done.");
}

function argumentString(name: string, value: string | number | null): string {
    if (value == null) return name;
    return `${name}=${value}`;
}

function argumentList(args: { [key: string]: string | number | null }): string[] {
    return Object.entries(args).map(([name, value]) => argumentString(name, value));
}

export { readConfiguration, validateConfiguration, writeCore, argumentList };
