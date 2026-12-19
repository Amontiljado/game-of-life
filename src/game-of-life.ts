import {container} from "tsyringe";
import {WorldState} from "./world-state";
import {DEFAULT_CELL_TYPES_COUNT, HEIGHT, WIDTH} from "./constants";
import {Cell} from "./models/cell";
import {GameRule} from "./models/game-rule";
import {CellStatus} from "./models/cell-status";


export class GameOfLife {
    private state: WorldState = container.resolve(WorldState);
    protected generation: number;
    protected deadToAliveNeighbors: Set<number>;
    protected aliveToAliveNeighbors: Set<number>;
    protected maxAge: number;

    public initialize(lifeProbability: number, pattern: GameRule) {
        this.generation = 0;
        const state: Cell[][] = [];

        this.updatePattern(pattern);

        for (let i = 0; i < HEIGHT; i++) {
            const row: Cell[] = [];
            for (let j = 0; j < WIDTH; j++) {
                const status = this.getStatusWithProbability(lifeProbability);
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
        this.state.initialize(state);
    }

    public updatePattern(gameRules: GameRule) {
        const {deadToAlive, aliveToAlive, generations} = gameRules;

        this.deadToAliveNeighbors = new Set(deadToAlive);
        this.aliveToAliveNeighbors = new Set(aliveToAlive);
        this.maxAge = generations - 1;
    }

    // todo check same-state problem in a better way
    public getNextState() {
        this.generation++;
        console.log(`Calculating new state #${this.generation}`);
        for (let i = 0; i < HEIGHT; i++) {
            for (let j = 0; j < WIDTH; j++) {
                const aliveNeighbours = this.countAliveNeighbours(i, j);
                const oldStatus = this.state.getCellStatus(i, j);
                const newStatus = this.getCellNextStatus(oldStatus, aliveNeighbours);
                this.state.registerCellUpdate(i, j, newStatus);
            }
        }

        console.log(`State #${this.generation} calculated, ${this.state.changedCount} cells changed their state`);
    };

    public invertState(updateChangedCount?: boolean) {
        if (this.maxAge + 1 > DEFAULT_CELL_TYPES_COUNT) throw new Error(`Impossible to invert state for a game with ${this.maxAge + 1} cell states`);

        // here we expect cell statuses to be binary (either alive or dead, no aging)
        this.state.invertState(updateChangedCount);
    }

    protected getCellNextStatus(currentStatus: number, aliveNeighbours: number): number {
        switch (true) {
            case currentStatus === CellStatus.DEAD:
                // dead -> became newborn or stay dead
                return this.deadToAliveNeighbors.has(aliveNeighbours)
                    ? CellStatus.ALIVE
                    : CellStatus.DEAD;
            case currentStatus === CellStatus.ALIVE && this.aliveToAliveNeighbors.has(aliveNeighbours):
                // newborn -> staying young
                return CellStatus.ALIVE;
            default:
                // newborn or adult -> continue to age or die
                return currentStatus + 1 > this.maxAge
                    ? CellStatus.DEAD
                    : currentStatus + 1;
        }
    };

    protected countAliveNeighbours(row: number, column: number): number {
        const topRow = row !== 0 ? row - 1 : HEIGHT - 1;
        const bottomRow = row !== HEIGHT - 1 ? row + 1 : 0;
        const leftColumn = column !== 0 ? column - 1 : WIDTH - 1;
        const rightColumn = column !== WIDTH - 1 ? column + 1 : 0;

        // todo support different search patterns
        // clockwise
        return [
            this.state.getCellStatus(topRow, column),
            this.state.getCellStatus(topRow, rightColumn),
            this.state.getCellStatus(row, rightColumn),
            this.state.getCellStatus(bottomRow, rightColumn),
            this.state.getCellStatus(bottomRow, column),
            this.state.getCellStatus(bottomRow, leftColumn),
            this.state.getCellStatus(row, leftColumn),
            this.state.getCellStatus(topRow, leftColumn),
        ].reduce((acc, value) => {
            if (value === CellStatus.ALIVE) acc++;
            return acc;
        }, 0);
    }

    private getStatusWithProbability(probability: number): number {
        return Math.random() < probability
            ? CellStatus.ALIVE
            : CellStatus.DEAD;
    }
}