import {GameRule} from "../models/game-rule";
import {DEFAULT_CELL_TYPES_COUNT} from "../constants";

// Expected pattern: B[<digits>[/S[<digits>[/<generations>]]]], case insensitive
export const parseRules = (value: string): GameRule => {
    const regExp = new RegExp(/^b\d*(\/s\d*(\/((1\d+)|([2-9]\d*)))?)?$/gi);
    if (!regExp.test(value)) throw new Error(`Invalid game rule: ${value}`);

    const [born, alive = "", generations = DEFAULT_CELL_TYPES_COUNT] = value.split("/");
    const [bornSet, aliveSet] = [born, alive]
        .map(rule => new Set(
            rule
                .slice(1)
                .split("")
                .map(Number)
        ));

    return {
        deadToAlive: [...bornSet].sort().reverse(),
        aliveToAlive: [...aliveSet].sort().reverse(),
        generations: +generations,
    };
};