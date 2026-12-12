import "reflect-metadata";
import "./styles/index.css";
import {Main} from "./main";
import {Configurator} from "./configurator";
import {ConfigurationState} from "./configuration-state";

new ConfigurationState();
new Configurator();

const canvas = document.getElementById("canvas") as HTMLCanvasElement;
new Main(canvas);