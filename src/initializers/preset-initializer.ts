import {Initializer} from "../models/initializer";
import {Cell} from "../models/cell";
import {presetToStatuses} from "../utils/preset-to-statuses";
import {CONFIGURATION_STATE_TOKEN, HEIGHT, WIDTH} from "../constants";
import {CellStatus} from "../models/cell-status";
import {Configuration} from "../models/configuration";
import {container} from "tsyringe";
import {InitializationType} from "../models/initialization-type";


export const presetInitializer: Initializer = (): Cell[][] => {
    const config: Configuration = container.resolve<Configuration>(CONFIGURATION_STATE_TOKEN);
    const preset = config.getInitializationSettings(InitializationType.PRESET);

    const state: Cell[][] = [];

    const {width, height, pattern} = preset;
    const presetStatuses = presetToStatuses(width, height, pattern);
    const [startX, startY] = [
        Math.round((WIDTH - width) / 2),
        Math.round((HEIGHT - height) / 2),
    ];

    for (let i = 0; i < HEIGHT; i++) {
        const row: Cell[] = [];
        for (let j = 0; j < WIDTH; j++) {
            const status = i >= startY && i < startY + height && j >= startX && j < startX + width
                ? presetStatuses[i - startY][j - startX]
                : CellStatus.DEAD;

            const cell: Cell = {
                row: i, column: j,
                status,
                next: status,
                changed: true
            };
            row.push(cell);
        }
        state.push(row);
    }


    return state;
}