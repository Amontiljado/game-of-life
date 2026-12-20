import {InitializationType} from "../models/initialization-type";
import {Initializer} from "../models/initializer";
import {Configuration} from "../models/configuration";
import {container} from "tsyringe";
import {CONFIGURATION_STATE_TOKEN} from "../constants";
import {randomInitializer} from "./random-initializer";
import {presetInitializer} from "./preset-initializer";
import {patternInitializer} from "./pattern-initializer";


export const getInitializer = (): Initializer => {
    const {initializationType}: Configuration = container.resolve<Configuration>(CONFIGURATION_STATE_TOKEN);

    switch (initializationType) {
        case InitializationType.PRESET:
            return presetInitializer;
        case InitializationType.PATTERN:
            return patternInitializer;
        case InitializationType.RANDOM:
        default:
            if (initializationType !== InitializationType.RANDOM) {
                console.warn(`Unknown initializer type: ${initializationType}, using RANDOM instead`);
            }
            return randomInitializer;
    }
}