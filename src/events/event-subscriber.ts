import {CustomEventDetails} from "../models/custom-event-details";


type Constructor = new (...args: any[]) => {};

// Allows to use EventSubscriber both independently and as a base for EventBus (emitter + subscriber)
export function eventSubscriberMixin<TBase extends Constructor>(Base: TBase) {
    return class EventSubscriber extends Base {
        constructor(...rest: any[]) {
            super(rest);

            document.body.addEventListener(
                "custom", (event: CustomEvent<CustomEventDetails>) => this.handleEvent(event)
            );
        }

        protected handleEvent(_event: CustomEvent<CustomEventDetails>): void {
            throw new Error("Method not implemented");
        };
    };
}

export const EventSubscriber = eventSubscriberMixin(class {});