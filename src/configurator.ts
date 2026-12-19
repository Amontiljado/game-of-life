import {container} from "tsyringe";
import {ConfigurationState} from "./configuration-state";
import {CellType} from "./models/cell-type";
import {EventType} from "./models/event-type";
import {DEFAULT_CELL_TYPES_COUNT} from "./constants";
import {EventEmitter} from "./events/event-emitter";
import {StateFieldType} from "./models/state-field-type";
import {parseRules} from "./utils/parse-rules";
import {ChangeStatePayload} from "./models/change-state-payload";
import {Configuration} from "./models/configuration";

export class Configurator extends EventEmitter {
    private readonly config: Configuration;

    private readonly lifeProbabilityInput: HTMLInputElement;

    private readonly styleSelector: HTMLSelectElement;

    private readonly playButton: HTMLButtonElement;
    private readonly drawButton: HTMLButtonElement;
    private readonly resetButton: HTMLButtonElement;
    private readonly invertButton: HTMLButtonElement;
    private readonly nextStepButton: HTMLButtonElement;

    private readonly currentGameRule: HTMLElement;
    private readonly gameRuleTypes: HTMLFieldSetElement;
    private readonly predefinedGameRuleSelector: HTMLSelectElement;
    private readonly customGameRuleField: HTMLInputElement;
    private isCustomRule = false;

    constructor() {
        super();

        this.config = container.resolve(ConfigurationState);

        this.playButton = document.getElementById("play") as HTMLButtonElement
        this.drawButton = document.getElementById("draw") as HTMLButtonElement;
        this.resetButton = document.getElementById("reset") as HTMLButtonElement;
        this.invertButton = document.getElementById("invert") as HTMLButtonElement;
        this.nextStepButton = document.getElementById("step") as HTMLButtonElement;

        this.lifeProbabilityInput = document.getElementById("lifeProbability") as HTMLInputElement;

        this.styleSelector = document.getElementById("style") as HTMLSelectElement;

        this.gameRuleTypes = document.getElementById("game-rules-type") as HTMLFieldSetElement;
        this.currentGameRule = document.getElementById("current-rule");
        this.predefinedGameRuleSelector = document.getElementById("game") as HTMLSelectElement;
        this.customGameRuleField = document.getElementById("custom-game-rule") as HTMLInputElement;

        this.init();
    }

    private init() {
        this.configureInitializationPanel();
        this.configureControlPanel();
        this.configureStylePanel();
        this.configureGameTypePanel();
    }

    private configureInitializationPanel() {
        const lifeProbability = this.config.lifeProbability;
        this.lifeProbabilityInput.value = lifeProbability * 100 + '';

        this.lifeProbabilityInput.addEventListener("input", event => {
            event.stopPropagation();
            const probability = parseInt(this.lifeProbabilityInput.value) / 100;
            this.sendEvent(EventType.CHANGE_STATE, {
                field: StateFieldType.LIFE_PROBABILITY,
                value: probability,
            } as ChangeStatePayload);

            this.resetButton.click();
        });
    }

    private configureControlPanel() {
        this.configurePlayButton();
        this.configureResetButton();
        this.configureInvertButton();
        this.configureNextStepButton();
    }

    private configurePlayButton() {
        this.playButton.addEventListener("click", event => {
            event.stopPropagation();
            this.setPlayback(!this.config.playback);
        });
        this.sendEvent(EventType.CHANGE_STATE, {
            field: StateFieldType.PLAYBACK,
            value: false,
        });
    }

    private setPlayback(newPlaybackState: boolean) {
        this.drawButton.disabled = newPlaybackState;
        this.nextStepButton.disabled = newPlaybackState;
        this.lifeProbabilityInput.disabled = newPlaybackState;
        this.styleSelector.disabled = newPlaybackState;

        this.predefinedGameRuleSelector.disabled = newPlaybackState;
        this.gameRuleTypes.disabled = newPlaybackState;
        this.customGameRuleField.disabled = newPlaybackState;

        this.sendEvent(EventType.CHANGE_STATE, {
            field: StateFieldType.PLAYBACK,
            value: newPlaybackState,
        });
        this.playButton.innerText = newPlaybackState ? "Pause" : "Play";
    };

    private configureResetButton() {
        this.resetButton.addEventListener("click", event => {
            event.stopPropagation();
            if (this.config.playback) {
                // playButton works as play/pause button,
                // so this actually stops the playback 
                this.playButton.click();
            }
            
            this.sendEvent(EventType.RESET_GAME);
        });
    }

    private configureInvertButton() {
        this.invertButton.addEventListener("click", event => {
            event.stopPropagation();
            this.sendEvent(EventType.INVERT_STATE);
        });
    }

    private configureNextStepButton() {
        this.nextStepButton.addEventListener("click", event => {
            event.stopPropagation();
            this.sendEvent(EventType.NEXT_STEP);
        });
    }

    private configureStylePanel() {
        this.styleSelector.addEventListener("change", event => {
            event.stopPropagation();

            const style = this.styleSelector.value as CellType;
            this.sendEvent(EventType.CHANGE_STATE, {
                field: StateFieldType.NODE_STYLE,
                value: style,
            });
        });
    }

    private configureGameTypePanel() {
        this.setupRulesList();

        // hide/show controls
        this.gameRuleTypes.addEventListener("change", event => {
            event.stopPropagation();
            const target = event.target as HTMLInputElement;

            this.isCustomRule = target.value === "custom-rule";
            this.predefinedGameRuleSelector.hidden = this.isCustomRule;
            this.customGameRuleField.hidden = !this.isCustomRule;
        });

        const changeGameRule = (event: Event) => {
            event.stopPropagation();

            // 1. get active rule depending on the rule type (predefined selector or custom input)
            const gameRule: string = this.isCustomRule
                ? this.customGameRuleField.value
                : this.predefinedGameRuleSelector.value;

            // 2. for custom input, check validation first
            const {validity} = this.customGameRuleField;
            if (this.isCustomRule && (!validity.valid || !gameRule)) return;
            if (!this.isCustomRule) {
                this.customGameRuleField.value = gameRule;
            }

            try {
                // 3. update state and show new rule in UI
                const parsedRule = parseRules(gameRule);
                this.sendEvent(EventType.CHANGE_STATE, {
                    field: StateFieldType.GAME_RULE,
                    value: parsedRule,
                });
                this.currentGameRule.innerText = `Active rule: ${gameRule.toUpperCase()}`;

                // 4. fire event for update, disable save button (and, optionally, inversion state button)
                // state inversion makes no sense if there is more than 2 cell states
                this.invertButton.disabled = parsedRule.generations !== DEFAULT_CELL_TYPES_COUNT;
            } catch (error) {
                console.error(error.message);
            }
        };

        this.customGameRuleField.addEventListener("input", changeGameRule);
        this.predefinedGameRuleSelector.addEventListener("change", changeGameRule);
    }

    private setupRulesList() {
        const rules = this.config.rules;

        rules.forEach(({rule, name, default: isDefault}) => {
            const option = document.createElement("option");
            option.value = rule;
            option.label = name;

            if (isDefault) {
                option.selected = isDefault;
                this.customGameRuleField.value = rule;
                this.currentGameRule.innerText = `Active rule: ${rule.toUpperCase()}`;
            }

            this.predefinedGameRuleSelector.appendChild(option);
        });
    }
}