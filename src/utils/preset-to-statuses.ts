import {CellStatus} from "../models/cell-status";

export const presetToStatuses = (width: number, height: number, pattern: string): CellStatus[][] => {
    const statuses: CellStatus[][] = [];
    const rows = pattern
        // removing end of the pattern and everything after it
        .replace(/!.*/, "")
        // splitting into rows and removing EoL symbols
        .split("$");

    rows.forEach(row => {
        // console.log(`PRESET: new row ${row}`);
        const result: CellStatus[] = [];
        let i = 0;
        let count = "";

        while (i < row.length) {
            const char = row[i];
            // console.log(`PRESET: new char ${char}`);
            if (Number.isInteger(+char)) {
                // console.log(`PRESET: new char is number, continuing`);
                // Gathering a multiplier character by character
                count += char;
                i++;
                continue;
            }

            // adding N statuses, N === multiplier
            const multiplier = +(count || 1);
            // console.log(`PRESET: new char is status, multiplier is ${multiplier}, adding to the result`);
            result.push(
                ...new Array(multiplier).fill(
                    char === "b"
                        ? CellStatus.DEAD
                        : CellStatus.ALIVE
                )
            );
            count = "";
            i++;
        }

        // Dead cells may be omitted at the end of the pattern, this will explicitly add them
        if (result.length < width) {
            // console.log(`PRESET: padding row to expected length`);
            result.push(
                ...new Array(width - result.length)
                    .fill(CellStatus.DEAD)
            );
        }

        statuses.push(result);
    });

    // Dead rows may be omitted too, so we have to add them to the end
    if (statuses.length < height) {
        // console.log(`PRESET: padding matrix to expected number of rows`);
        statuses.push(
            ...new Array(height - statuses.length)
                .fill(new Array(width).fill(CellStatus.DEAD))
        );
    }

    return statuses;
}