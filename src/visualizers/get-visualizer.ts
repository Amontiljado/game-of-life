import {CellType} from "../models/cell-type";
import {DefaultVisualizer} from "./default";
import {CircleVisualizer} from "./circle";


export const getVisualizer = (type: CellType) => {
    switch (type) {
        case CellType.CIRCLE:
            return CircleVisualizer;
        default:
            if (type !== CellType.DEFAULT) {
                console.warn(`Cannot find visualizer for type ${type}, default visualizer will be used`);
            }
            return DefaultVisualizer;
    }
}