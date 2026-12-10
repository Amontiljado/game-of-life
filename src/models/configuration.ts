import {CellType} from "./cell-type";
import {GameRules} from "./game-rules";

export interface Configuration {
    lifeProbability: number;
    playback: boolean;
    nodeStyle: CellType;
    gameRules: GameRules;
}