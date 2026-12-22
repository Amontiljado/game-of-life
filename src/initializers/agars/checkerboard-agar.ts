import {CellStatus} from "../../models/cell-status";

// NOTE: that's 4 cells, not 4 px!
const SQUARE_SIZE = 4;
export const getCheckerboardAgarCellStatus = (row: number, column: number): CellStatus => {
    const [virtualRow, virtualColumn] = [
        Math.floor(row / SQUARE_SIZE),
        Math.floor(column / SQUARE_SIZE),
    ];

    if (virtualRow % 2) return virtualColumn % 2 ? CellStatus.ALIVE : CellStatus.DEAD;

    return virtualColumn % 2 ? CellStatus.DEAD : CellStatus.ALIVE;
}