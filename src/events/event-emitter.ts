import {EventType} from "../models/event-type";
import {ChangeStatePayload} from "../models/change-state-payload";

export class EventEmitter {
    sendEvent(type: EventType): void;
    sendEvent<T>(type: EventType.CHANGE_STATE, payload: ChangeStatePayload): void;
    sendEvent<T>(type: EventType, payload?: T): void {
        const event = new CustomEvent("custom", {bubbles: true, detail: {
                type, payload
            }});
        document.body.dispatchEvent(event);
    }
}