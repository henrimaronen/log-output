import { connect } from "@nats-io/transport-node";
import { startHealthServer } from "./health.ts";
import { sendToSlack } from "./slack.ts";

const PORT: number = Number(process.env.PORT ?? 3000);
const NATS_URL: string = process.env.NATS_URL ?? "nats://localhost:4222";

const nc = await connect({ servers: NATS_URL });
console.log(`Connected to ${nc.getServer()}`);

startHealthServer(nc, PORT);

const subscription = nc.subscribe("todos.*", { queue: "broadcaster" });

for await (const message of subscription) {
  const text: string = `[${message.subject}] ${message.string()}`;
  console.log(text);

  try {
    await sendToSlack(text);
  } catch (err: unknown) {
    console.error("Slack message not sent:", err);
  }
}
