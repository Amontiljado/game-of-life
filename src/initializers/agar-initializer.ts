import {Initializer} from "../models/initializer";
import {Configuration} from "../models/configuration";
import {container} from "tsyringe";
import {CONFIGURATION_STATE_TOKEN, HEIGHT, WIDTH} from "../constants";
import {InitializationType} from "../models/initialization-type";
import {Cell} from "../models/cell";
import {CellStatus} from "../models/cell-status";
import {AgarType} from "../models/agar-type";
import {getHorizontalStripesAgarCellStatus, getVerticalStripesAgarCellStatus} from "./agars/stripes-agar";
import {getCheckerboardAgarCellStatus} from "./agars/checkerboard-agar";
import {getOnionRingsAgarCellStatus} from "./agars/onion-rings-agar";
import {getHoundstoothAgarCellStatus} from "./agars/houndstooth-agar";
import {getChickenWireAgarCellStatus} from "./agars/chicken-wire-agar";
import {getSquaredanceAgarAgarCellStatus} from "./agars/squaredance-agar";


export const agarInitializer: Initializer = () => {
    const config: Configuration = container.resolve<Configuration>(CONFIGURATION_STATE_TOKEN);

    const agarType = config.getInitializationSettings(InitializationType.AGAR);
    const state: Cell[][] = [];

    for (let i = 0; i < HEIGHT; ++i) {
        const row: Cell[] = [];
        for (let j = 0; j < WIDTH; ++j) {
            const status = getAgarCellStatus(agarType, i, j);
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

const getAgarCellStatus = (type: AgarType, row: number, column: number): CellStatus => {
    switch (type) {
        case AgarType.STRIPES_HORIZONTAL_W1:
        case AgarType.STRIPES_VERTICAL_W1:
            return type === AgarType.STRIPES_HORIZONTAL_W1
                ? getHorizontalStripesAgarCellStatus(row, column, 1)
                : getVerticalStripesAgarCellStatus(row, column, 1);
        case AgarType.STRIPES_HORIZONTAL_W2:
        case AgarType.STRIPES_VERTICAL_W2:
            return type === AgarType.STRIPES_HORIZONTAL_W2
                ? getHorizontalStripesAgarCellStatus(row, column, 2)
                : getVerticalStripesAgarCellStatus(row, column, 2);
        case AgarType.CHICKEN_WIRE:
            return getChickenWireAgarCellStatus(row, column);
        case AgarType.CHECKERBOARD:
            return getCheckerboardAgarCellStatus(row, column);
        case AgarType.ONION_RINGS:
            return getOnionRingsAgarCellStatus(row, column);
        case AgarType.HOUNDSTOOTH:
            return getHoundstoothAgarCellStatus(row, column);
        case AgarType.SQUAREDANCE:
            return getSquaredanceAgarAgarCellStatus(row, column);
        default:
            return CellStatus.DEAD;
    }
}