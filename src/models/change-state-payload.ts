import {StateFieldType} from "./state-field-type";
import {GameRules} from "./game-rules";
import {CellType} from "./cell-type";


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
    field: StateFieldType.GAME_RULES,
    value: GameRules;
};