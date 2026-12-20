import {Initializer} from "../models/initializer";
import {Cell} from "../models/cell";
import {CONFIGURATION_STATE_TOKEN, HEIGHT, WIDTH} from "../constants";
import {container} from "tsyringe";
import {Configuration} from "../models/configuration";
import {CellStatus} from "../models/cell-status";
import {InitializationType} from "../models/initialization-type";


export const randomInitializer: Initializer = (): Cell[][] => {
    const config: Configuration = container.resolve<Configuration>(CONFIGURATION_STATE_TOKEN);

    const lifeProbability = config.getInitializationSettings(InitializationType.RANDOM);
    const state: Cell[][] = [];

    for (let i = 0; i < HEIGHT; i++) {
        const row: Cell[] = [];
        for (let j = 0; j < WIDTH; j++) {
            const status = getStatusWithProbability(lifeProbability);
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

const getStatusWithProbability = (probability: number): number => {
    return Math.random() < probability
        ? CellStatus.ALIVE
        : CellStatus.DEAD;
}