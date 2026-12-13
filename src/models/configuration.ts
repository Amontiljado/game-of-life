import {CellType} from "./cell-type";
import {GameRules} from "./game-rules";
import {RulePreset} from "./rule-preset";

export interface Configuration {
    lifeProbability: number;
    playback: boolean;
    nodeStyle: CellType;
    gameRules: GameRules;

    getAlgorithmList(): RulePreset[];
    getAlgorithmConfiguration(value: GameRules): RulePreset | null;
}