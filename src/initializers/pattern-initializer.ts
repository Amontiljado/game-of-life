import {Initializer} from "../models/initializer";
import {Configuration} from "../models/configuration";
import {container} from "tsyringe";
import {CONFIGURATION_STATE_TOKEN, HEIGHT, WIDTH} from "../constants";
import {InitializationType} from "../models/initialization-type";
import {Cell} from "../models/cell";
import {CellStatus} from "../models/cell-status";
import {PatternType} from "../models/pattern-type";

export const patternInitializer: Initializer = () => {
    const config: Configuration = container.resolve<Configuration>(CONFIGURATION_STATE_TOKEN);

    const pattern = config.getInitializationSettings(InitializationType.PATTERN);
    const state: Cell[][] = [];

    for (let i = 0; i < HEIGHT; ++i) {
        const row: Cell[] = [];
        for (let j = 0; j < WIDTH; ++j) {
            const status = getPatternCellStatus(pattern, i, j);
            row.push({
                row: i, column: j,
                status,
                next: status,
                changed: true
            });
        }
        state.push(row);
    }

    return state;
}

const getPatternCellStatus = (pattern: PatternType, row: number, column: number): CellStatus => {
    switch (pattern) {
        case PatternType.STRIPES_HORIZONTAL:
            return getHorizontalStripesCellStatus(row, column);
        case PatternType.STRIPES_VERTICAL:
            return getVerticalStripesCellStatus(row, column);
        case PatternType.CHECKERBOARD:
            return getCheckerboardCellStatus(row, column);
        default:
            return getDeadPatternCellStatus(row, column);
    }
}

const getDeadPatternCellStatus = (_row: number, _column: number): CellStatus => CellStatus.DEAD;

// NOTE: that's 4 cells, not 4 px!
const SQUARE_SIZE = 4;
const getCheckerboardCellStatus = (row: number, column: number): CellStatus => {
    const [virtualRow, virtualColumn] = [
        Math.floor(row / SQUARE_SIZE),
        Math.floor(column / SQUARE_SIZE),
    ];

    if (virtualRow % 2) return virtualColumn % 2 ? CellStatus.ALIVE : CellStatus.DEAD;

    return virtualColumn % 2 ? CellStatus.DEAD : CellStatus.ALIVE;
}

// NOTE: 4 cells, not 4 px!
const STRIPE_SIZE = 4;
const getVerticalStripesCellStatus = (_row: number, column: number): CellStatus => {
    const virtualColumn = Math.floor(column / STRIPE_SIZE);
    return virtualColumn % 2 ? CellStatus.ALIVE : CellStatus.DEAD;
}
const getHorizontalStripesCellStatus = (row: number, _column: number): CellStatus => {
    const virtualRow = Math.floor(row / SQUARE_SIZE);
    return virtualRow % 2 ? CellStatus.ALIVE : CellStatus.DEAD;
}