import {CellType} from "./cell-type";
import {GameRule} from "./game-rule";
import {RuleConfiguration} from "./rule-configuration";
import {InitializationType} from "./initialization-type";
import {InitializationDetails} from "./initialization-details";

export interface Configuration {
    playback: boolean;
    nodeStyle: CellType;
    gameRule: GameRule;
    rules: RuleConfiguration[];
    initializationType: InitializationType;

    getAlgorithmConfiguration(value: GameRule): RuleConfiguration | null;

    getInitializationSettings<T extends InitializationType>(type: T): InitializationDetails[T];
}