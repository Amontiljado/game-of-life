import {CellStatus} from "../../models/cell-status";


const [ALIVE, DEAD] = [CellStatus.ALIVE, CellStatus.DEAD];
const houndstooth = [
    [ DEAD, DEAD, DEAD, ALIVE, ],
    [ ALIVE, ALIVE, DEAD, ALIVE, ],
    [ ALIVE, DEAD, ALIVE, ALIVE, ],
    [ ALIVE, DEAD, DEAD, DEAD, ],
];
export const getHoundstoothAgarCellStatus = (row: number, column: number): CellStatus => {
    // Need to shift 1 cell down and right
    const [normalizedY, normalizedX] = [(row + 1) % 4, (column + 1) % 4];
    return houndstooth[normalizedY][normalizedX];
}