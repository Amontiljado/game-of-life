import {singleton} from "tsyringe";
import {DEFAULT_LIFE_PROBABILITY} from "./constants";
import {CellType} from "./models/cell-type";
import {GameType} from "./models/game-type";
import {Configuration} from "./models/configuration";

@singleton()
export class ConfigurationState implements Configuration {
    _playback: boolean = false;
    get playback(): boolean {
        return this._playback;
    }

    _lifeProbability: number = DEFAULT_LIFE_PROBABILITY;
    get lifeProbability(): number {
        return this._lifeProbability;
    }

    _nodeStyle: CellType = CellType.DEFAULT;
    get nodeStyle(): CellType {
        return this._nodeStyle;
    }

    _gameType: GameType = GameType.DEFAULT;
    get gameType(): GameType {
        return this._gameType;
    }
}




