import "reflect-metadata";
import "./styles/index.css";
import {Main} from "./main";
import {Configurator} from "./configurator";
import {ConfigurationState} from "./configuration-state";
import {container} from "tsyringe";
import {CONFIGURATION_STATE_TOKEN} from "./constants";
import {loadFile} from "./utils/load-file";
import {RuleConfigurationGroups} from "./models/rule-configuration";


const canvas = document.getElementById("canvas") as HTMLCanvasElement;
container.registerSingleton(CONFIGURATION_STATE_TOKEN, ConfigurationState);
const configState = container.resolve<ConfigurationState>(CONFIGURATION_STATE_TOKEN);

loadFile<RuleConfigurationGroups>("./rules.json")
    .then(rules => {
        configState.init(rules);
        new Configurator(rules);
        new Main(canvas);
    });