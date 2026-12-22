import {PresetConfiguration} from "./preset-configuration";
import {InitializationType} from "./initialization-type";
import {AgarType} from "./agar-type";


export type InitializationDetails = {
    [InitializationType.RANDOM]: number,
    [InitializationType.PRESET]: PresetConfiguration,
    [InitializationType.AGAR]: AgarType,
    [InitializationType.MANUAL]: boolean,
}