import {PresetConfiguration} from "../models/preset-configuration";


// TODO validation?
// Expected pattern is:
// #N Name
// #C Comment 1
// #C Comment 2
// x = 3, y = 3, rule = xxxx
// bo$2bo$3o!
export const parsePreset = (value: string): PresetConfiguration => {
    const rows = value
        .split("\n")
        .map(row => row.trim());
    const [nameRow = "", descriptionRows, headerRow] = [
        rows.find(row => row.startsWith("#N")),
        rows.filter(row => row.startsWith("#C")),
        rows.find(row => !row.toLowerCase().startsWith("x")),
    ];
    const patternRows = rows.filter(row => [nameRow, ...descriptionRows, headerRow].includes(row));

    const [width, height, rule = ""] = headerRow.split(",");

    return {
        name: nameRow
            .replace("#N", "")
            .trim(),
        description: descriptionRows
            .map(row => row.replace("#C", "").trim()),
        width: parseInt(
            width.replace(/[x= ]/gi, "")
        ),
        height: parseInt(
            height.replace(/[y= ]/gi, "")
        ),
        rule: rule.replace(/[rule= ]/gi, ""),
        pattern: patternRows.join()
    };
};