import {CellStatus} from "../../models/cell-status";

export const getVerticalStripesAgarCellStatus = (_row: number, column: number, width: number): CellStatus => {
    const virtualColumn = Math.floor(column / width);
    return virtualColumn % 2 ? CellStatus.ALIVE : CellStatus.DEAD;
}
export const getHorizontalStripesAgarCellStatus = (row: number, _column: number, width: number): CellStatus => {
    const virtualRow = Math.floor(row / width);
    return virtualRow % 2 ? CellStatus.ALIVE : CellStatus.DEAD;
}