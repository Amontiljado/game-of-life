import {State} from "./models/state";
import {DEFAULT_CELL_TYPES_COUNT, HEIGHT, WIDTH} from "./constants";
import {Cell} from "./models/cell";
import {GameRules} from "./models/game-rules";

const DEAD = 0;
const ALIVE = 1;

export class GameOfLife {
    protected state: State;
    protected generation: number;
    protected deadToAliveNeighbors: number[];
    protected aliveToAliveNeighbors: number[];
    protected maxAge: number;

    public initialize(lifeProbability: number, pattern: GameRules): State {
        this.generation = 0;
        this.state = [];

        this.updatePattern(pattern);

        for (let i = 0; i < HEIGHT; i++) {
            const row: Cell[] = [];
            for (let j = 0; j < WIDTH; j++) {
                const status = this.getStatusWithProbability(lifeProbability);
                const cell = {
                    row: i, column: j,
                    status,
                    next: status,
                    changed: true
                };
                row.push(cell);
            }
            this.state.push(row);
        }

        return this.state;
    }

    public updatePattern(gameRules: GameRules) {
        const {deadToAlive, aliveToAlive, generations} = gameRules;

        this.deadToAliveNeighbors = deadToAlive;
        this.aliveToAliveNeighbors = aliveToAlive;
        this.maxAge = generations - 1;
    }

    // todo return state, check same-state problem in a better way
    public getNextState(): number {
        let changedCount = 0;
        this.generation++;
        console.log(`Calculating new state #${this.generation}`);
        for (let i = 0; i < HEIGHT; i++) {
            for (let j = 0; j < WIDTH; j++) {
                const cell = this.state[i][j];
                const aliveNeighbours = this.countAliveNeighbours(i, j);
                cell.next = this.getCellNextStatus(cell.status, aliveNeighbours);
                cell.changed = cell.status !== cell.next;

                if (cell.changed) changedCount++;
            }
        }

        console.log(`State #${this.generation} calculated, ${changedCount} cells changed their state`);
        return changedCount;
    };

    public invertState(): State {
        if (this.maxAge + 1 > DEFAULT_CELL_TYPES_COUNT) throw new Error(`Impossible to invert state for a game with ${this.maxAge + 1} cell states`);

        // here we expect cell statuses to be binary (either alive or dead, no aging)
        for (let i = 0; i < HEIGHT; i++) {
            for (let j = 0; j < WIDTH; j++) {
                const cell = this.state[i][j];
                cell.status = cell.status === DEAD ? ALIVE : DEAD;
                if (cell.next !== undefined) {
                    cell.next = cell.next === DEAD ? ALIVE : DEAD;
                }
                cell.changed = true;
            }
        }
        return this.state;
    }

    public getCurrentState(): State {
        return this.state;
    }

    protected getCellNextStatus(currentStatus: number, aliveNeighbours: number): number {
        switch (true) {
            case currentStatus === DEAD:
                // dead -> became newborn or stay dead
                return this.deadToAliveNeighbors.includes(aliveNeighbours) ? ALIVE : DEAD;
            case currentStatus === ALIVE && this.aliveToAliveNeighbors.includes(aliveNeighbours):
                // newborn -> staying young
                return ALIVE;
            default:
                // newborn or adult -> continue to age or die
                return currentStatus + 1 > this.maxAge ? DEAD : currentStatus + 1;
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
            this.state[topRow][column].status,
            this.state[topRow][rightColumn].status,
            this.state[row][rightColumn].status,
            this.state[bottomRow][rightColumn].status,
            this.state[bottomRow][column].status,
            this.state[bottomRow][leftColumn].status,
            this.state[row][leftColumn].status,
            this.state[topRow][leftColumn].status,
        ].reduce((acc, value) => {
            if (value === ALIVE) acc++;
            return acc;
        }, 0);
    }

    private getStatusWithProbability(probability: number): number {
        return Math.random() < probability ? ALIVE : DEAD;
    }
}