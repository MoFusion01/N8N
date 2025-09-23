import { App, SocketModeReceiver } from "@slack/bolt";
import axios from "axios";

const appToken   = process.env.SLACK_APP_TOKEN;   // xapp-..., requires connections:write
const botToken   = process.env.SLACK_BOT_TOKEN;   // xoxb-...
const n8nWebhook = process.env.WEBHOOK_URL;   // https://<your-domain>/webhook/<id>/webhook

const receiver = new SocketModeReceiver({ appToken });
const app = new App({ token: botToken, receiver });

// Ack ANY events quickly, then forward the full payload to n8n
app.event(/.*/, async ({ body, ack }) => {
  await ack();                    // respond within ~3s per Slack guidance
  axios.post(n8nWebhook, body).catch(() => {});
});

(async () => {
  await app.start();
  console.log("⚡️ Socket-mode relay running");
})();
