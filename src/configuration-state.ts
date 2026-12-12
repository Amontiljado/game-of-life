import {singleton} from "tsyringe";
import {DEFAULT_LIFE_PROBABILITY} from "./constants";
import {CellType} from "./models/cell-type";
import {GameType} from "./models/game-type";
import {Configuration} from "./models/configuration";
import {GameRules} from "./models/game-rules";
import {parseRules} from "./utils/parse-rules";
import {EventBus} from "./events/event-bus";
import {CustomEventDetails} from "./models/custom-event-details";
import {EventType} from "./models/event-type";
import {ChangeStatePayload} from "./models/change-state-payload";
import {StateFieldType} from "./models/state-field-type";

@singleton()
export class ConfigurationState extends EventBus implements Configuration {
    constructor() {
        super();
    }

    private _playback: boolean = false;
    get playback(): boolean {
        return this._playback;
    }

    private _lifeProbability: number = DEFAULT_LIFE_PROBABILITY;
    get lifeProbability(): number {
        return this._lifeProbability;
    }

    private _nodeStyle: CellType = CellType.DEFAULT;
    get nodeStyle(): CellType {
        return this._nodeStyle;
    }

    private _gameRules: GameRules = parseRules(GameType.DEFAULT);
    get gameRules(): GameRules {
        return this._gameRules;
    }

    handleEvent(event: CustomEvent<CustomEventDetails<ChangeStatePayload>>) {
        const {type, payload} = event.detail;
        if (type !== EventType.CHANGE_STATE) return;

        event.stopPropagation();
        const {field, value} = payload;

        switch (field) {
            case StateFieldType.PLAYBACK:
                this._playback = value;
                if (value) {
                    this.sendEvent(EventType.PLAY_GAME);
                }
                return;
            case StateFieldType.LIFE_PROBABILITY:
                this._lifeProbability = value;
                return;
            case StateFieldType.NODE_STYLE:
                this._nodeStyle = value;
                this.sendEvent(EventType.CHANGE_STYLE);
                return;
            case StateFieldType.GAME_RULES:
                try {
                    this._gameRules = value;
                    this.sendEvent(EventType.CHANGE_RULES);
                } catch (error) {
                    alert(error.message);
                }
                return;
            default:
                console.error(`Attempting to change state field: ${field}`);
        }
    }
}




