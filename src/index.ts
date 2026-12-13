import "reflect-metadata";
import "./styles/index.css";
import {Main} from "./main";
import {Configurator} from "./configurator";
import {ConfigurationState} from "./configuration-state";
import {container} from "tsyringe";

const canvas = document.getElementById("canvas") as HTMLCanvasElement;
container
    .resolve(ConfigurationState)
    .init()
    .then(() => {
        new Configurator();
        new Main(canvas);
    });