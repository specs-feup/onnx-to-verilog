import { fileURLToPath } from "node:url";
import { join, dirname, resolve } from "node:path";
import { copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

import { argumentList } from "../utils/utils.js";

export default function cToVerilog(inputPath: string, outputPath: string, configuration: any) {
    // The third pass transformes the C code in-place. Clava does not provide an API
    // that can be called. Instead, we have to run the clava command with a JS file
    // to be executed by Clava itself (main.ts). The following lines find the paths
    // to the required components.

    const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
    const clava = join(root, "node_modules", ".bin", "clava");
    const injected = join(root, "dist", "utils", "clava.js");

    console.log("Running Clava...");
    // Clava will write the resulting C file to the current working directory
    const clavaResult = spawnSync(clava, ["classic", injected, "-p", inputPath], {
        stdio: "inherit"
    });

    if (clavaResult.error) throw clavaResult.error;
    if (clavaResult.status !== 0) throw new Error("An error occured while running Clava");


    // The environment variable BAMBU_PATH must be set and pointing to the Bambu
    // executable to use.

    console.log("Running Bambu...");

    const bambuPath = process.env.BAMBU_PATH;
    if (bambuPath === undefined) throw new Error("please install Bambu and set the BAMBU_PATH environment variable");

    const bambuResult = spawnSync(bambuPath, [
            inputPath,
            "--top-fname=entry",
            "--generate-components=mix",
            "-lm",
        ...argumentList(configuration.parameters.bambu_arguments ?? {})
        ], {
        stdio: "inherit"
    });

    if (bambuResult.error) throw bambuResult.error;
    if (bambuResult.status !== 0) throw new Error("An error occured while running Bambu");

    // Bambu always stores the output file in `{top_fname}.`
    const top_fname = configuration.parameters.bambu_arguments?.["--top-fname"] ?? "entry";
    copyFileSync(`${top_fname}.v`, outputPath);

    return null;
}
