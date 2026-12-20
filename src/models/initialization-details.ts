import {PresetConfiguration} from "./preset-configuration";
import {InitializationType} from "./initialization-type";
import {PatternType} from "./pattern-type";


export type InitializationDetails = {
    [InitializationType.RANDOM]: number,
    [InitializationType.PRESET]: PresetConfiguration,
    [InitializationType.PATTERN]: PatternType,
    [InitializationType.MANUAL]: boolean,
}