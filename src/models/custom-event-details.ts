import {EventType} from "./event-type";

export interface CustomEventDetails<T = never> {
    type: EventType;
    payload: T;
}