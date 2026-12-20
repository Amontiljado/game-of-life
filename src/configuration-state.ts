import {injectable} from "tsyringe";
import {DEFAULT_CELL_TYPES_COUNT, DEFAULT_LIFE_PROBABILITY} from "./constants";
import {CellType} from "./models/cell-type";
import {GameType} from "./models/game-type";
import {Configuration} from "./models/configuration";
import {GameRule} from "./models/game-rule";
import {parseRule} from "./utils/parse-rule";
import {EventBus} from "./events/event-bus";
import {CustomEventDetails} from "./models/custom-event-details";
import {EventType} from "./models/event-type";
import {ChangeStatePayload} from "./models/change-state-payload";
import {StateFieldType} from "./models/state-field-type";
import {RuleConfiguration} from "./models/rule-configuration";
import rules from "../data/rules.json";
import {InitializationType} from "./models/initialization-type";
import {InitializationDetails} from "./models/initialization-details";
import {PatternType} from "./models/pattern-type";


@injectable()
export class ConfigurationState extends EventBus implements Configuration {
    constructor() {
        super();
    }

    async init() {
        const ruleConfigs: RuleConfiguration[] = rules as RuleConfiguration[];
        this._rules = new Map(ruleConfigs.map(
            presets => ([presets.rule.toUpperCase(), presets])
        ));
    }

    private _rules: Map<string, RuleConfiguration>;
    get rules(): RuleConfiguration[] {
        return [...this._rules.values()];
    }

    private _playback: boolean = false;
    get playback(): boolean {
        return this._playback;
    }

    private _nodeStyle: CellType = CellType.DEFAULT;
    get nodeStyle(): CellType {
        return this._nodeStyle;
    }

    private _gameRule: GameRule = parseRule(GameType.DEFAULT);
    get gameRule(): GameRule {
        return this._gameRule;
    }

    private _initializationType: InitializationType = InitializationType.RANDOM;
    get initializationType(): InitializationType {
        return this._initializationType;
    }

    private readonly _initializationSettings: InitializationDetails = {
        [InitializationType.RANDOM]: DEFAULT_LIFE_PROBABILITY,
        [InitializationType.PRESET]: null,
        [InitializationType.PATTERN]: PatternType.CHECKERBOARD,
        [InitializationType.MANUAL]: false,
    };

    getInitializationSettings<T extends InitializationType>(type: T): InitializationDetails[T] {
        return this._initializationSettings[type];
    }

    protected handleEvent(event: CustomEvent<CustomEventDetails<ChangeStatePayload>>) {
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
            case StateFieldType.NODE_STYLE:
                this._nodeStyle = value;
                this.sendEvent(EventType.CHANGE_STYLE);
                return;
            case StateFieldType.GAME_RULE:
                try {
                    this._gameRule = value;
                    this.sendEvent(EventType.CHANGE_RULES);
                } catch (error) {
                    alert(error.message);
                }
                return;
            case StateFieldType.INITIALIZATION_TYPE:
                this._initializationType = value;
                this.sendEvent(EventType.RESET_GAME);
                return;

            case StateFieldType.LIFE_PROBABILITY:
                this._initializationSettings[InitializationType.RANDOM] = value;
                return;
            case StateFieldType.PATTERN:
                this._initializationSettings[InitializationType.PATTERN] = value;
                return;
            default:
                console.error(`Attempting to change state field: ${field}`);
        }
    }

    getAlgorithmConfiguration(value: GameRule): RuleConfiguration | null {
        const {deadToAlive, aliveToAlive, generations} = value;
        const query = `B${deadToAlive.join()}/S${aliveToAlive.join()}`;

        const candidates = [`${query}/${generations}`];
        if (generations === DEFAULT_CELL_TYPES_COUNT) {
            // default generations count may be omitted in the notation
            candidates.push(query);
        }

        return candidates
            .map(candidate => this._rules.get(candidate))
            .find(Boolean) || null;
    }
}




