import { fileURLToPath } from "node:url";
import { join, dirname, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { exit } from "node:process";

import { argumentList } from "../utils/utils.js";

export default function cToVerilog(inputPath: string, configuration: any) {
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
            inputPath,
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
}
