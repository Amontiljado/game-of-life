import {Visualizer} from "./visualizer";
import {CELL_SIZE} from "../constants";

export class DefaultVisualizer extends Visualizer {
    protected drawCell(x: number, y: number, status: number): void {
        if (status) {
            this.context.beginPath();
            this.context.rect(x, y, CELL_SIZE, CELL_SIZE);
            this.context.fillStyle = this.getColor(status, [0, 100, 0]);
            this.context.fill();
        } else {
            this.context.clearRect(x, y, CELL_SIZE, CELL_SIZE);
        }
    }
}