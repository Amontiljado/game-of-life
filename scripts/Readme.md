# RLE to JSON converter

Allows you to easily convert dozens of *.rle* files into a resulting JSON file. <br/>
See *[./src/models/preset-configuration.ts](./src/models/preset-configuration.ts)* for details.

Made with ChatGPT (duh).


## Usage
`chmod +x rle-to-json.sh` first.

Basic usage (current directory → presets.json):
```shell
./rle-to-json.sh ./ presets.json
```

Full example (custom directory, preset size restrictions):
```shell
./rle-to-json.sh ./my-awesome-directory presets.json 500 250
```
All presets with *x > 500* and/or *height > 250* will be omitted from the output. At the end script will show you the list of the omitted files.