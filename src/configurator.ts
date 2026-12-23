import {container} from "tsyringe";
import {InitializationType} from "./models/initialization-type";
import {CellType} from "./models/cell-type";
import {EventType} from "./models/event-type";
import {CONFIGURATION_STATE_TOKEN, DEFAULT_CELL_TYPES_COUNT} from "./constants";
import {EventEmitter} from "./events/event-emitter";
import {StateFieldType} from "./models/state-field-type";
import {parseRule} from "./utils/parse-rule";
import {ChangeStatePayload} from "./models/change-state-payload";
import {Configuration} from "./models/configuration";
import {AgarType} from "./models/agar-type";
import {RuleConfigurationGroups} from "./models/rule-configuration";


export class Configurator extends EventEmitter {
    private readonly config: Configuration;

    private readonly lifeProbabilityInput: HTMLInputElement;

    private readonly styleSelector: HTMLSelectElement;

    private readonly playButton: HTMLButtonElement;
    private readonly resetButton: HTMLButtonElement;
    private readonly invertButton: HTMLButtonElement;
    private readonly nextStepButton: HTMLButtonElement;

    private readonly fieldInitializationTabs: HTMLFieldSetElement;
    private readonly fieldInitializationTypes: HTMLFieldSetElement;
    private readonly initAgarSelector: HTMLSelectElement;

    private readonly gameTypeTabs: HTMLFieldSetElement;
    private readonly currentGameRule: HTMLElement;
    private readonly gameRuleTypes: HTMLFieldSetElement;
    private readonly predefinedGameRuleSelector: HTMLSelectElement;
    private readonly customGameRuleField: HTMLInputElement;
    private isCustomRule = false;

    constructor(rules: RuleConfigurationGroups) {
        super();

        this.config = container.resolve<Configuration>(CONFIGURATION_STATE_TOKEN);

        this.playButton = document.getElementById("play") as HTMLButtonElement
        this.resetButton = document.getElementById("reset") as HTMLButtonElement;
        this.invertButton = document.getElementById("invert") as HTMLButtonElement;
        this.nextStepButton = document.getElementById("step") as HTMLButtonElement;

        this.lifeProbabilityInput = document.getElementById("lifeProbability") as HTMLInputElement;

        this.styleSelector = document.getElementById("style") as HTMLSelectElement;

        this.gameTypeTabs = document.getElementById("game-types") as HTMLFieldSetElement;
        this.gameRuleTypes = document.getElementById("game-rules-type") as HTMLFieldSetElement;
        this.currentGameRule = document.getElementById("current-rule");
        this.predefinedGameRuleSelector = document.getElementById("game") as HTMLSelectElement;
        this.customGameRuleField = document.getElementById("custom-game-rule") as HTMLInputElement;

        this.fieldInitializationTabs = document.getElementById("initialization-types") as HTMLFieldSetElement;
        this.fieldInitializationTypes = document.getElementById("field-init") as HTMLFieldSetElement;
        this.initAgarSelector = document.getElementById("agar-selector") as HTMLSelectElement;

        this.init(rules);
    }

    private init(rules: RuleConfigurationGroups) {
        this.setupRulesList(rules);
        this.configureInitializationPanel();
        this.configureControlPanel();
        this.configureStylePanel();
        this.configureGameTypePanel();
    }

    private configureInitializationPanel() {
        const lifeProbability = this.config.getInitializationSettings(InitializationType.RANDOM);
        this.lifeProbabilityInput.value = lifeProbability * 100 + '';

        this.fieldInitializationTypes.addEventListener("change", event => {
            event.stopPropagation();

            const target = event.target as HTMLInputElement;
            const value = target.value as InitializationType;

            this.fieldInitializationTabs.setAttribute("data-state", value);
            this.sendEvent(
                EventType.CHANGE_STATE,
                {field: StateFieldType.INITIALIZATION_TYPE, value}
            );
        });

        this.initAgarSelector.addEventListener("change", event => {
            event.stopPropagation();
            const value = this.initAgarSelector.value as AgarType;

            this.sendEvent(
                EventType.CHANGE_STATE,
                {field: StateFieldType.AGAR, value}
            );
            this.sendEvent(EventType.RESET_GAME);
        });


        this.lifeProbabilityInput.addEventListener("input", event => {
            event.stopPropagation();
            const probability = parseInt(this.lifeProbabilityInput.value) / 100;

            this.sendEvent(EventType.CHANGE_STATE, {
                field: StateFieldType.LIFE_PROBABILITY,
                value: probability,
            } as ChangeStatePayload);
            this.sendEvent(EventType.RESET_GAME);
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
    }

    private setPlayback(newPlaybackState: boolean) {
        this.nextStepButton.disabled = newPlaybackState;
        this.fieldInitializationTypes.disabled = newPlaybackState;
        this.fieldInitializationTabs.disabled = newPlaybackState;
        this.styleSelector.disabled = newPlaybackState;

        this.gameRuleTypes.disabled = newPlaybackState;
        this.gameTypeTabs.disabled = newPlaybackState;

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
                this.setPlayback(false);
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
        // hide/show controls
        this.gameRuleTypes.addEventListener("change", event => {
            event.stopPropagation();
            const target = event.target as HTMLInputElement;

            this.gameTypeTabs.setAttribute("data-state", target.value);
            this.isCustomRule = target.value === "custom-rule";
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
                const parsedRule = parseRule(gameRule);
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

    private setupRulesList(ruleGroups: RuleConfigurationGroups) {
        Object.keys(ruleGroups).forEach(groupName => {
            const group = document.createElement("optgroup");
            group.label = groupName;

            const rules = ruleGroups[groupName];
            rules.forEach(({rule, name, default: isDefault}) => {
                const option = document.createElement("option");
                option.value = rule;
                option.label = name;

                if (isDefault) {
                    option.selected = isDefault;
                    this.customGameRuleField.value = rule;
                    this.currentGameRule.innerText = `Active rule: ${rule.toUpperCase()}`;
                }

                group.appendChild(option);
            });

            this.predefinedGameRuleSelector.appendChild(group);
        });
    }
}