import TypedWebSocket from "./socket.js";

import type { EventArgumentTypes, EventListener } from "./types.js";

export class TypedWebSocketList<TReceiveEvents, TSendEvents = TReceiveEvents> extends Array<
  TypedWebSocket<TReceiveEvents, TSendEvents>
> {
  public constructor(...items: Array<TypedWebSocket<TReceiveEvents, TSendEvents>>) {
    super(...items);
    Object.setPrototypeOf(this, Object.create(TypedWebSocketList.prototype));
  }

  public async open(): Promise<void> {
    await Promise.all(this.map((socket) => socket.open()));
  }

  public close(): void {
    for (let i = 0; i < this.length; i++) {
      this[i].close();
    }
  }

  public remove<TEvent extends keyof TReceiveEvents>(
    event: TEvent,
    listener: EventListener<TReceiveEvents[TEvent]>,
  ): void {
    for (let i = 0; i < this.length; i++) {
      this[i].remove(event, listener);
    }
  }

  public removeAll<TEvent extends keyof TReceiveEvents>(event: TEvent): void {
    for (let i = 0; i < this.length; i++) {
      this[i].removeAll(event);
    }
  }

  public on<TEvent extends keyof TReceiveEvents>(
    event: TEvent,
    listener: EventListener<TReceiveEvents[TEvent]>,
  ): void {
    for (let i = 0; i < this.length; i++) {
      this[i].on(event, listener);
    }
  }

  public async send<TEvent extends keyof TSendEvents>(
    event: TEvent,
    ...args: EventArgumentTypes<TSendEvents[TEvent]>
  ): Promise<void> {
    for (let i = 0; i < this.length; i++) {
      this[i].send(event, ...args);
    }
  }

  public async receive<TEvent extends keyof TReceiveEvents>(
    event: TEvent | Array<TEvent>,
    timeout?: number,
  ): Promise<keyof TReceiveEvents> {
    const events = event instanceof Array ? [...event] : [event];
    const promise = new Promise<keyof TReceiveEvents>((resolve, reject) => {
      for (let i = 0; i < this.length; i++) {
        this[i]
          .receive(events, timeout)
          .then((event) => {
            this.forEach((socket) => socket.received(events, true, event));
            resolve(event);
          })
          .catch(() => {
            this.forEach((socket) => socket.received(events, false));
            reject();
          });
      }
    });

    return promise;
  }

  public async error(error: Error, close = false): Promise<void> {
    for (let i = 0; i < this.length; i++) {
      this[i].error(error, close);
    }
  }
}
