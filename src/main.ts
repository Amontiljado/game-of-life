import "reflect-metadata";
import {container} from "tsyringe";
import {CELL_SIZE, DELAY, HEIGHT, WIDTH} from "./constants";
import {Visualizer} from "./visualizers/visualizer";
import {getVisualizer} from "./visualizers/get-visualizer";
import {GameOfLife} from "./game-of-life";
import {State} from "./models/state";
import {Configurator} from "./configurator";
import {ConfigurationState} from "./configuration-state";
import {CustomEventDetails} from "./models/custom-event-details";
import {EventType} from "./models/event-type";
import {Configuration} from "./models/configuration";

export class Main {
    private readonly configurator: Configurator;
    private readonly config: Configuration = container.resolve(ConfigurationState);

    // todo draw mode
    // private draw: boolean = false;

    private visualizer: Visualizer;
    private gameOfLife: GameOfLife;

    private state: State;

    private invertOnNextStep = false;

    constructor(private readonly canvas: HTMLCanvasElement, configPanel: Element) {
        this.configurator = new Configurator(configPanel);
        this.visualizer = new (getVisualizer(this.config.nodeStyle))(this.canvas);

        this.init();
    }

    init() {
        this.configureCanvas();
        this.configureGame();
        this.configureEventBus();
    }

    configureEventBus() {
        document.body.addEventListener("custom", (event: CustomEvent<CustomEventDetails>) => {
            event.stopPropagation();
            const {type} = event.detail;

            switch (type) {
                case EventType.PLAY_GAME:
                    return this.setPlayback();
                case EventType.RESET_GAME:
                    return this.resetGame();
                case EventType.INVERT_STATE:
                    return this.invertGameState();
                case EventType.NEXT_STEP:
                    return this.drawNextStep();
                case EventType.CHANGE_STYLE:
                    return this.changeVisualizer();
                case EventType.CHANGE_RULES:
                    return this.updateGameRules();
                default:
                    alert(`Unknown event type: ${type}`);
            }
        });
    }

    configureCanvas() {
        this.canvas.width = WIDTH * CELL_SIZE;
        this.canvas.height = HEIGHT * CELL_SIZE;
        this.canvas.getContext('2d').strokeStyle = 'transparent';
    }

    changeVisualizer() {
        this.visualizer = new (getVisualizer(this.config.nodeStyle))(this.canvas);
        this.visualizer.drawState(this.state, true);
    }

    updateGameRules() {
        this.gameOfLife.updatePattern(this.config.gameType);
    }

    resetGame() {
        const {lifeProbability, gameType} = this.config;
        this.state = this.gameOfLife.initialize(lifeProbability, gameType);
        this.visualizer.drawState(this.state);
    }

    drawNextStep() {
        this.gameOfLife.getNextState();
        this.state = this.gameOfLife.getCurrentState();
        this.visualizer.drawState(this.state);
    }

    invertGameState() {
        if (this.config.playback) {
            this.invertOnNextStep = true;
        } else {
            this.state = this.gameOfLife.invertState();
            this.visualizer.drawState(this.state, true);
        }
    }

    configureGame() {
        this.gameOfLife = new GameOfLife();
        this.state = this.gameOfLife.initialize(this.config.lifeProbability, this.config.gameType);
        this.visualizer.drawState(this.state, true);
    }

    private setPlayback() {
        if (this.config.playback) {
            this.playGame();
        }
    }

    private playGame () {
        const changedCells = this.gameOfLife.getNextState();
        if (this.config.playback && changedCells) {
            this.state = this.gameOfLife.getCurrentState();
            if (this.invertOnNextStep) {
                this.state = this.gameOfLife.invertState();
                this.invertOnNextStep = false;
            }
            this.visualizer.drawState(this.state);
            setTimeout(() => this.playGame(), DELAY);
        } else {
            // TODO stop automatically if no changed cells
            // this.setPlayback(false);
        }
    };
}

new Main(
    document.getElementById("canvas") as HTMLCanvasElement,
    document.getElementById("config-panel")
);


