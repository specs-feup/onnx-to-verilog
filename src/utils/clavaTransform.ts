import { fork } from "node:child_process";

const worker = new URL("./clavaWorker.js", import.meta.url);

export default function clavaTransform(source: string): Promise<void> {
    // Clava is not built to provide an API that can be imported. Instead, we
    // are to run Clava passing as argument a JS file to be executed by it. For
    // various reasons, this is somewhat cumbersome, and we opt for the usage of
    // some Clava internals. The script clavaWorker.js deals with these, but
    // since the Java VM will hang until the process that spawned it exits, we
    // run those commands on a separate process, which allows us to exit it and
    // prevent an instance of Java during the rest of the compilation.

    return new Promise((resolve, reject) => {
        fork(worker, [source]).on("exit", code => {
            if (code === 0) resolve();
            else reject(new Error("An error occured while running Bambu"));
        });
    });
}
