import { Weaver } from "@specs-feup/lara/code/Weaver.js";
import { weaverConfig } from "@specs-feup/clava/code/WeaverConfiguration.js";

// This worker deals with the internals of Weaver and Clava initialization.

const source = process.argv[2];

// Initialize Weaver
// @ts-ignore
await Weaver.setupWeaver({ _: [] }, weaverConfig);
Weaver.start();


// This region should have the contents of the file that is normally passed as
// argument to Clava. For instance, in the Clava project template
// (https://github.com/specs-feup/clava-project-template), the contents of the
// file dist/main.js should be placed here. Imports have to be dynamic, since
// they require prior Weaver initialization.

const Clava = (await import("@specs-feup/clava/api/clava/Clava.js")).default;
Clava.addExistingFile(source);
Clava.writeCode(".");


Weaver.shutdown();
// We explicitly exit to prevent the Java VM from hanging
process.exit(0);
