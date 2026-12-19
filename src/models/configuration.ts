import {CellType} from "./cell-type";
import {GameRule} from "./game-rule";
import {RuleConfiguration} from "./rule-configuration";

export interface Configuration {
    lifeProbability: number;
    playback: boolean;
    nodeStyle: CellType;
    gameRules: GameRule;
    rules: RuleConfiguration[];

    getAlgorithmConfiguration(value: GameRule): RuleConfiguration | null;
}