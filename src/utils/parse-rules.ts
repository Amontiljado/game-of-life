import {GameRules} from "../models/game-rules";
import {DEFAULT_CELL_TYPES_COUNT} from "../constants";

// Expected pattern: B[<digits>]/S[<digits>][/<generations>], case insensitive
export const parseRules = (value: string): GameRules => {
    const regExp = new RegExp(/^B\d*\/S\d*(\/[2-9]\d*)?$/gi);
    if (!regExp.test(value)) throw new Error(`Invalid game rule: ${value}`);

    const [born, alive = "", generations = 2] = value.split("/");
    const [bornSet, aliveSet] = [born, alive]
        .map(rule => new Set(
            rule
                .slice(1)
                .split("")
                .map(Number)
        ));

    return {
        deadToAlive: [...bornSet],
        aliveToAlive: [...aliveSet],
        // 2 states (alive/dead) by default
        generations: !!generations ? +generations : DEFAULT_CELL_TYPES_COUNT,
    };
};