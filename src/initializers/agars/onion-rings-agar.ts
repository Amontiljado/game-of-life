import {CellStatus} from "../../models/cell-status";


const [ALIVE, DEAD] = [CellStatus.ALIVE, CellStatus.DEAD];

const onionN = 3;
// Default size = 12
const onionLength = onionN * 4;
// Half-square pattern
const onionRings = [
    [ ALIVE, ALIVE, ALIVE, ALIVE, ALIVE, ALIVE, ],
    [ ALIVE, DEAD, DEAD, DEAD, DEAD, ALIVE, ],
    [ ALIVE, DEAD, ALIVE, ALIVE, DEAD, ALIVE, ]
];
export const getOnionRingsAgarCellStatus = (row: number, column: number): CellStatus => {
    const onionSize = onionLength / 2;
    const [normalizedY, normalizedX] = [row % onionSize, column % onionLength];
    const patternRow = normalizedY <= 2
        ? onionRings[normalizedY]
        : onionRings[onionSize - 1 - normalizedY];
    return normalizedX <= 5
        ? patternRow[normalizedX]
        : Math.abs(
            patternRow[onionSize - 1 - (normalizedX % onionSize)] - 1
        );
}