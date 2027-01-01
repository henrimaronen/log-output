import { connect, type NatsConnection } from "@nats-io/transport-node";
import type { Todo } from "../types/todo.ts";

const NATS_URL: string = process.env.NATS_URL ?? "nats://localhost:4222";

let connection: NatsConnection | undefined;

export const connectToNats = async (): Promise<void> => {
  connection = await connect({
    servers: NATS_URL,
    waitOnFirstConnect: true,
    maxReconnectAttempts: -1,
  });
  console.log(`Connected to NATS at ${connection.getServer()}`);
};

export const publishTodo = (event: "created" | "updated", todo: Todo): void => {
  if (connection === undefined) {
    console.error(`NATS not connected, todos.${event} not sent`);
    return;
  }
  connection.publish(`todos.${event}`, JSON.stringify(todo));
};
