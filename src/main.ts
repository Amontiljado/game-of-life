import {container} from "tsyringe";
import {CELL_SIZE, DELAY, HEIGHT, WIDTH} from "./constants";
import {Visualizer} from "./visualizers/visualizer";
import {getVisualizer} from "./visualizers/get-visualizer";
import {GameOfLife} from "./game-of-life";
import {WorldState} from "./world-state";
import {ConfigurationState} from "./configuration-state";
import {CustomEventDetails} from "./models/custom-event-details";
import {EventType} from "./models/event-type";
import {Configuration} from "./models/configuration";
import {EventSubscriber} from "./events/event-subscriber";

export class Main extends EventSubscriber {
    private readonly config: Configuration = container.resolve(ConfigurationState);

    // todo draw mode
    // private draw: boolean = false;

    private visualizer: Visualizer;
    private readonly gameOfLife = new GameOfLife();

    private readonly state = container.resolve(WorldState);

    private invertOnNextStep = false;

    constructor(private readonly canvas: HTMLCanvasElement) {
        super();

        this.visualizer = new (getVisualizer(this.config.nodeStyle))(this.canvas);

        this.init();
    }

    private init() {
        this.configureCanvas();
        this.configureGame();
    }

    handleEvent(event: CustomEvent<CustomEventDetails>): void {
        const {type} = event.detail;

        if (type === EventType.CHANGE_STATE) return;
        event.stopPropagation();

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
        }
    }

    private configureCanvas() {
        this.canvas.width = WIDTH * CELL_SIZE;
        this.canvas.height = HEIGHT * CELL_SIZE;
        this.canvas.getContext("2d").strokeStyle = "transparent";
    }

    private changeVisualizer() {
        this.visualizer = new (getVisualizer(this.config.nodeStyle))(this.canvas);
        this.visualizer.drawState(true);
    }

    private updateGameRules() {
        this.gameOfLife.updatePattern(this.config.gameRules);
    }

    private resetGame() {
        const {lifeProbability, gameRules} = this.config;
        this.gameOfLife.initialize(lifeProbability, gameRules);
        this.visualizer.drawState();
    }

    private drawNextStep() {
        this.gameOfLife.getNextState();
        this.visualizer.drawState();
    }

    private invertGameState() {
        if (this.config.playback) {
            this.invertOnNextStep = true;
        } else {
            this.gameOfLife.invertState();
            this.visualizer.drawState(true);
        }
    }

    private configureGame() {
        this.gameOfLife.initialize(this.config.lifeProbability, this.config.gameRules);
        this.visualizer.drawState();
    }

    private setPlayback() {
        if (this.config.playback) {
            this.playGame();
        }
    }

    private playGame () {
        this.gameOfLife.getNextState();
        if (this.config.playback && this.state.changedCount) {
            if (this.invertOnNextStep) {
                this.gameOfLife.invertState(true);
                this.invertOnNextStep = false;
            }
            this.visualizer.drawState();
            setTimeout(() => this.playGame(), DELAY);
        } else {
            // TODO stop automatically if no changed cells
            // this.setPlayback(false);
        }
    };
}