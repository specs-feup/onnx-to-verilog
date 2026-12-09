import { writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

import { transformModel, Recipes } from "@specs-feup/onnx-flow";

export default async function onnxToC(inputPath: string, outputPath: string, configuration: any) {
    const transformedModel = "model.onnx";

    // The first pass transforms the ONNX file with ONNX-flow

    try {
        await transformModel(inputPath, transformedModel, [
            new Recipes.canonicalization.Softmax()
        ]);
    } catch (error) {
        return `ONNX Transformation error: ${error}`;
    }


    // The second pass compiles the ONNX file into a C file, using ONNX2C. The
    // environment variable BAMBU_PATH must be set and pointing to the Bambu
    // executable to use.

    const onnx2cPath = process.env.ONNX2C_PATH;
    if (onnx2cPath === undefined) throw new Error("Please install onnx2c and set the ONNX2C_PATH environment variable");

    const onnx2cResult = spawnSync(onnx2cPath, [transformedModel]);

    if (onnx2cResult.error) throw onnx2cResult.error;
    if (onnx2cResult.status !== 0) throw new Error("An error occured while running onnx2c");

    writeFileSync(outputPath, onnx2cResult.stdout);

    return null;
}
