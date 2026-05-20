import { EventEmitter } from "events";

const globalForBus = globalThis;
export const bus = globalForBus.__leadBus || new EventEmitter();
bus.setMaxListeners(0); 
globalForBus.__leadBus = bus;
