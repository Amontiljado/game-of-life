import {Cell} from "./models/cell";
import {singleton} from "tsyringe";
import {HEIGHT, WIDTH} from "./constants";
import {CellStatus} from "./models/cell-status";
import {getInitializer} from "./initializers/get-initializer";


@singleton()
export class WorldState {
    private cells: Cell[][];

    private _changedCount: number;
    get changedCount() {
        return this._changedCount;
    }

    initialize() {
        const initializer = getInitializer();
        this.cells = initializer();
        this._changedCount = HEIGHT * WIDTH;
    }

    getUpdatedCells(forceUpdate?: boolean): Omit<Cell, "changed">[] {
        return this.cells
            .flat()
            .filter(({changed}) => forceUpdate || changed)
            .map(({row, column, status, next}) => ({
                row, column, status, next
            }));
    }

    getCellStatus(x: number, y: number): number {
        const cell = this.getCell(x, y);
        return cell.status;
    }

    // TODO unsafe if generations > 2
    invertState(updateChangedCount?: boolean) {
        this.cells.forEach(
            row => row.forEach(
                cell => {
                    cell.status = cell.status === CellStatus.DEAD ? CellStatus.ALIVE : CellStatus.DEAD;
                    if (cell.next !== undefined) {
                        cell.next = cell.next === CellStatus.DEAD ? CellStatus.ALIVE : CellStatus.DEAD;
                    }
                    cell.changed = true;
                }
            )
        );
        if (updateChangedCount) this._changedCount = HEIGHT * WIDTH;
    }

    registerCellUpdate(x: number, y: number, nextState: number) {
        const cell = this.getCell(x, y);
        cell.next = nextState;
        cell.changed = cell.status !== cell.next;

        if (cell.changed) this._changedCount++;
    }

    applyCellUpdate(x: number, y: number) {
        const cell = this.getCell(x, y);

        cell.status = cell.next;
        cell.next = undefined;
        cell.changed = false;
        this._changedCount--;
    }

    private getCell(x: number, y: number): Cell {
        if (x > HEIGHT || y > WIDTH)
            throw new RangeError(`Wrong cell coordinates: ${x}, ${y}`);

        return this.cells[x][y];
    }
}