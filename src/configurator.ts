import {container} from "tsyringe";
import {ConfigurationState} from "./configuration-state";
import {CellType} from "./models/cell-type";
import {EventType} from "./models/event-type";
import {DEFAULT_CELL_TYPES_COUNT} from "./constants";

export class Configurator {
    private readonly config: ConfigurationState;

    private readonly lifeProbabilityInput: HTMLInputElement;
    private readonly lifeProbabilityLabel: HTMLLabelElement;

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
    private readonly saveNewRuleButton: HTMLButtonElement;
    private isCustomRule = false;

    constructor(private configPanel: Element) {
        this.config = container.resolve(ConfigurationState);

        this.playButton = document.getElementById("play") as HTMLButtonElement
        this.drawButton = document.getElementById("draw") as HTMLButtonElement;
        this.resetButton = document.getElementById("reset") as HTMLButtonElement;
        this.invertButton = document.getElementById("invert") as HTMLButtonElement;
        this.nextStepButton = document.getElementById("step") as HTMLButtonElement;

        this.lifeProbabilityInput = document.getElementById("lifeProbability") as HTMLInputElement;
        this.lifeProbabilityLabel = document.getElementById("lifeProbabilityLabel") as HTMLLabelElement;

        this.styleSelector = document.getElementById("style") as HTMLSelectElement;

        this.gameRuleTypes = document.getElementById("game-rules-type") as HTMLFieldSetElement;
        this.currentGameRule = document.getElementById("current-rule");
        this.predefinedGameRuleSelector = document.getElementById("game") as HTMLSelectElement;
        this.customGameRuleField = document.getElementById("custom-game-rule") as HTMLInputElement;
        this.saveNewRuleButton = document.getElementById("custom-game-rule-button") as HTMLButtonElement;

        this.init();
    }

    init() {
        this.configureProbability();
        this.configurePlayback();
        this.configureReset();
        this.configureInvert();
        this.configureNextStep();
        this.configureStyleSelector();
        this.configureGameTypeSelector();
    }

    configureProbability() {
        const lifeProbability = this.config.lifeProbability;
        this.lifeProbabilityInput.value = lifeProbability * 100 + '';
        this.lifeProbabilityLabel.innerText = `Life probability: ${this.lifeProbabilityInput.value}%`;

        this.lifeProbabilityInput.addEventListener("input", () => {
            this.config._lifeProbability = parseInt(this.lifeProbabilityInput.value) / 100;
            this.lifeProbabilityLabel.innerText = `Life probability: ${this.lifeProbabilityInput.value}%`;

            this.resetButton.click();
        });
    }

    configurePlayback() {
        this.playButton.addEventListener("click", () => this.setPlayback(!this.config.playback));
        this.config._playback = false;
    }

    private setPlayback(newPlaybackState: boolean) {
        this.drawButton.disabled = newPlaybackState;
        this.nextStepButton.disabled = newPlaybackState;
        this.lifeProbabilityInput.disabled = newPlaybackState;
        this.styleSelector.disabled = newPlaybackState;

        this.predefinedGameRuleSelector.disabled = newPlaybackState;
        this.gameRuleTypes.disabled = newPlaybackState;
        this.customGameRuleField.disabled = newPlaybackState;
        this.saveNewRuleButton.disabled = newPlaybackState;

        this.config._playback = newPlaybackState;
        this.playButton.innerText = newPlaybackState ? "Pause" : "Play";
        if (newPlaybackState) {
            this.sendEvent(EventType.PLAY_GAME);
        }
    };

    configureReset() {
        this.resetButton.addEventListener("click", () => {
            if (this.config.playback) {
                // playButton works as play/pause button,
                // so this actually stops the playback 
                this.playButton.click();
            }
            
            this.sendEvent(EventType.RESET_GAME);
        });
    }

    configureInvert() {
        this.invertButton.addEventListener("click", () => this.sendEvent(EventType.INVERT_STATE));
    }

    configureNextStep() {
        this.nextStepButton.addEventListener("click", () => this.sendEvent(EventType.NEXT_STEP));
    }

    configureStyleSelector() {
        this.styleSelector.addEventListener("change", () => {
            this.config._nodeStyle = this.styleSelector.value as CellType;
            this.sendEvent(EventType.CHANGE_STYLE);
        });
    }

    configureGameTypeSelector() {
        // hide/show controls
        this.gameRuleTypes.addEventListener("change", event => {
            event.stopPropagation();
            const target = event.target as HTMLInputElement;

            this.isCustomRule = target.value === "custom-rule";
            this.predefinedGameRuleSelector.hidden = this.isCustomRule;
            this.customGameRuleField.hidden = !this.isCustomRule;
            this.saveNewRuleButton.disabled = false;
        });

        // unlock save button
        const changeGameRule = (event: Event) => {
            event.stopPropagation();
            this.saveNewRuleButton.disabled = false;
        };

        this.customGameRuleField.addEventListener("change", changeGameRule);
        this.predefinedGameRuleSelector.addEventListener("change", changeGameRule);

        // 1. get active rule depending on the rule type (predefined selector or custom input)
        // 2. for custom input, check validation first
        // 3. update state and show new rule in UI
        // 4. fire event for update, disable save button (and, optionally, inversion state button)
        this.saveNewRuleButton.addEventListener("click", event => {
            event.stopPropagation();

            const gameRule: string = this.isCustomRule
                ? this.customGameRuleField.value
                : this.predefinedGameRuleSelector.value;

            const {validity} = this.customGameRuleField;
            if (this.isCustomRule && (!validity.valid || !gameRule)) return;

            this.currentGameRule.innerText = `Active rule: ${gameRule.toUpperCase()}`;
            this.config.gameRules = gameRule;

            // state inversion makes no sense if there is more than 2 cell states
            this.invertButton.disabled = this.config.gameRules.generations !== DEFAULT_CELL_TYPES_COUNT;

            this.sendEvent(EventType.CHANGE_RULES);
            this.saveNewRuleButton.disabled = true;
        });
    }

    private sendEvent<T>(type: EventType, payload?: T): void {
        const event = new CustomEvent("custom", {bubbles: true, detail: {
            type, payload
        }});
        this.configPanel.dispatchEvent(event);
    }
}