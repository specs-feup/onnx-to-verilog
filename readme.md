# onnx-to-verilog

A FuseSoC [generator](https://fusesoc.readthedocs.io/en/stable/user/build_system/generators.html) that compiles ONNX into Verilog using [onnx-flow](https://github.com/specs-feup/onnx-flow), [onnx2c](https://github.com/kraiskil/onnx2c), [Clava](https://github.com/specs-feup/clavabambu) and [Bambu](https://github.com/ferrandi/PandA-bambu). Generators are a mechanism built into FuseSoC that allow the generation of core files during the setup phase.

## Installation

To install _onnx-to-verilog_, you'll have to both install the dependencies and the package itself. For the dependencies:

- Please clone the [onnx2c repository](https://github.com/kraiskil/onnx2c) and follow the building instructions available on the repository. Once you have an executable binary, add its path to an environment variable `ONNX2C_PATH`. For instance, in a Linux system, and if the path is `/path/to/onnx2c`, you might add `export ONNX2C_PATH="/path/to/onnx2c"` to your `~/.bashrc` file.
- Please download the latest `.AppImage` release file from the [Bambu release page](https://release.bambuhls.eu/). As with _onnx2c_, create an environment variable `BAMBU_PATH` that points to it.

All that's left to do now is to install the `onnx-to-verilog` package:

```
npm install -g @specs-feup/onnx-to-verilog
```

The program should now be available under the command `onnx-to-verilog`, which completes the installation process. For information on the usage, see the next section.

## Usage

This program is built according to the FuseSoC specification for generators. It is therefore easy to use it inside FuseSoC, but it may also be used as a standalone application.

### Standalone

_onnx-to-verilog_ should be run with an argument that points to a YAML configuration file. This file is explained in detail in the [FuseSoC documentation](https://fusesoc.readthedocs.io/en/stable/user/build_system/generators.html), but, for our purposes, it should contain a `file_root` key pointing to the path where source files are to be found, and a dictionary of parameters which must include a value `input` for the ONNX file to be converted, a value `output` for the target file and a list of `steps` to execute. Currently, the supported steps are `onnx-to-c` and `c-to-verilog`. Additionally, command line arguments for Bambu may be provided. Here is a simple example:

```yaml
files_root: /home/bogosorter/code/fusesoc/specs/onnx-to-verilog
parameters:
  input: model.onnx
  output: model.v
  steps: [onnx-to-c, c-to-verilog]
  bambu_arguments:
    --clock-period: 25
    --clock-name: clk
    --disable-reg-init-value:
    -v4:
```

The various passes will output files to the current working directory. In particular, the files `entry.v` and `panda_libtech.v` contain the Verilog output of the model.

### FuseSoC

FuseSoC will simplify some of the details of the process. In your `.core` file, start by declaring the generator:

```
generators:
  onnx-to-verilog-generator:
    interpreter: onnx-to-verilog
    command: ""
    cache_type: input
    file_input_parameters: input
```

Next, you declare an instance of this generator with its own parameters:

```
generate:
  onnx-to-verilog:
    generator: onnx-to-verilog-generator
    parameters:
        input: model.onnx
        output: model.v
        steps: [onnx-to-c, c-to-verilog]
        bambu_arguments:
            --clock-period: 25
            --clock-name: clk
            --disable-reg-init-value:
            -v4:
```

Finally, in the `generate` parameter of your target, indicate that you want to use the generator instance:

```
generate: [onnx-to-verilog]
```

A [complete usage example with FuseSoC](https://github.com/specs-feup/onnx-to-verilog-example) is also available.
