import {EventEmitter} from "./event-emitter";
import {eventSubscriberMixin} from "./event-subscriber";


export const EventBus = eventSubscriberMixin(EventEmitter);