import {singleton} from "tsyringe";
import {DEFAULT_LIFE_PROBABILITY} from "./constants";
import {CellType} from "./models/cell-type";
import {GameType} from "./models/game-type";
import {Configuration} from "./models/configuration";
import {GameRules} from "./models/game-rules";
import {parseRules} from "./parse-rules";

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

    _gameRules: GameRules = parseRules(GameType.DEFAULT);
    get gameRules(): GameRules {
        return this._gameRules;
    }
    set gameRules(value: string) {
        try {
            this._gameRules = parseRules(value);
        } catch (error) {
            alert(error.message);
        }
    }
}




