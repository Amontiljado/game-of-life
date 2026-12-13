import {singleton} from "tsyringe";
import {DEFAULT_CELL_TYPES_COUNT, DEFAULT_LIFE_PROBABILITY} from "./constants";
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
import {RulePreset} from "./models/rule-preset";

@singleton()
export class ConfigurationState extends EventBus implements Configuration {
    constructor() {
        super();
        void this.init();
    }

    async init() {
        const {default: presets} = await import("../data/rules.json", {with: { type: "json" }});
        this.rules = new Map((presets as RulePreset[]).map(
            presets => ([presets.rule.toUpperCase(), presets])
        ));
    }

    private rules: Map<string, RulePreset>;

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

    getAlgorithmList(): RulePreset[] {
        return [...this.rules.values()];
    }

    getAlgorithmConfiguration(value: GameRules): RulePreset | null {
        const {deadToAlive, aliveToAlive, generations} = value;
        const query = `B${deadToAlive.join()}/S${aliveToAlive.join()}`;

        const candidates = [`${query}/${generations}`];
        if (generations === DEFAULT_CELL_TYPES_COUNT) {
            // default generations count may be omitted in the notation
            candidates.push(query);
        }

        return candidates
            .map(candidate => this.rules.get(candidate))
            .find(Boolean) || null;
    }
}




