#!/usr/bin/env bun
import { serve } from "bun";
import app from "./src/api/app";
import { DEFAULT_SERVER_PORT } from "./src/constants";

const port = Number(process.env.PORT) || DEFAULT_SERVER_PORT;

const handler = app.fetch.bind(app);

serve({
  port,
  fetch: handler,
});

console.log(`paypal-cli REST API listening on http://localhost:${port}`);
