import {CellType} from "./cell-type";
import {GameType} from "./game-type";

export interface Configuration {
    lifeProbability: number;
    playback: boolean;
    nodeStyle: CellType;
    gameType: GameType;
}