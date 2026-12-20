import "reflect-metadata";
import "./styles/index.css";
import {Main} from "./main";
import {Configurator} from "./configurator";
import {ConfigurationState} from "./configuration-state";
import {container} from "tsyringe";
import {CONFIGURATION_STATE_TOKEN} from "./constants";

const canvas = document.getElementById("canvas") as HTMLCanvasElement;
container.registerSingleton(CONFIGURATION_STATE_TOKEN, ConfigurationState);

container
    .resolve<ConfigurationState>(CONFIGURATION_STATE_TOKEN)
    .init()
    .then(() => {
        new Configurator();
        new Main(canvas);
    });