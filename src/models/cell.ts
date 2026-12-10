export interface Cell {
    row: number;
    column: number;

    status: number;
    changed: boolean;
    next?: number;
}