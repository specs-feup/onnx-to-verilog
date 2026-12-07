import { readFileSync, writeFileSync } from "node:fs";

import { parse, stringify } from "yaml";

type Error = string;

function readConfiguration(): any | Error {
    // The argument list must contain one and only one Yaml file which configures
    // the behavior of the program. This file follows the format specified by
    // FuseSoC for generators.

    const yamlFiles = process.argv.filter(path => path.endsWith(".yml"));
    if (yamlFiles.length != 1) return "Please provide one Yaml file as argument";

    return parse(readFileSync(yamlFiles[0], "utf-8"));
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

export { Error, readConfiguration, writeCore, argumentList };
