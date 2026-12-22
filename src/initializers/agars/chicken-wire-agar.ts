import {CellStatus} from "../../models/cell-status";


const [ALIVE, DEAD] = [CellStatus.ALIVE, CellStatus.DEAD];

// Maybe parametrize this somehow?
const chickenWire = [ DEAD, DEAD, DEAD, DEAD, ALIVE, ALIVE, ALIVE, DEAD, DEAD, ALIVE, ALIVE, ALIVE ];
export const getChickenWireAgarCellStatus = (row: number, column: number): CellStatus => {
    const [normalizedY, normalizedX] = [row % 2, column % chickenWire.length];
    const rawStatus = chickenWire[normalizedX];
    return normalizedY
        ? Math.abs(rawStatus - 1)
        : rawStatus;
}