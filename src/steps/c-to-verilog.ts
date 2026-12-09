import { fileURLToPath } from "node:url";
import { join, dirname, resolve } from "node:path";
import { copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

import clavaTransform from "../utils/clavaTransform.js";
import { argumentList } from "../utils/utils.js";

export default async function cToVerilog(inputPath: string, outputPath: string, configuration: any) {
    // The third pass transformes the C code in-place.
    console.log("Running Clava...");
    await clavaTransform(inputPath);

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
