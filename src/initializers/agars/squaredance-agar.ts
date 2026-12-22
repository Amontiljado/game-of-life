import {CellStatus} from "../../models/cell-status";


const [ALIVE, DEAD] = [CellStatus.ALIVE, CellStatus.DEAD];
const squareDance = [
    [ALIVE, ALIVE, DEAD, DEAD, DEAD, DEAD, DEAD, DEAD],
    [DEAD, DEAD, DEAD, DEAD, ALIVE, ALIVE, DEAD, DEAD],
    [DEAD, DEAD, ALIVE, DEAD, DEAD, DEAD, DEAD, ALIVE],
    [DEAD, DEAD, ALIVE, DEAD, DEAD, DEAD, DEAD, ALIVE],
    [DEAD, DEAD, DEAD, DEAD, ALIVE, ALIVE, DEAD, DEAD],
];
export const getSquaredanceAgarAgarCellStatus = (row: number, column: number): CellStatus => {
    const [normalizedY, normalizedX] = [row % squareDance.length, column % squareDance[0].length];
    return squareDance[normalizedY][normalizedX];
}