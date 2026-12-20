import {StateFieldType} from "./state-field-type";
import {GameRule} from "./game-rule";
import {CellType} from "./cell-type";
import {InitializationType} from "./initialization-type";
import {PatternType} from "./pattern-type";


export type ChangeStatePayload = {
    field: StateFieldType.PLAYBACK,
    value: boolean;
} | {
    field: StateFieldType.LIFE_PROBABILITY,
    value: number;
} | {
    field: StateFieldType.NODE_STYLE,
    value: CellType,
} | {
    field: StateFieldType.GAME_RULE,
    value: GameRule;
} | {
    field: StateFieldType.INITIALIZATION_TYPE,
    value: InitializationType,
} | {
    field: StateFieldType.PATTERN,
    value: PatternType
};