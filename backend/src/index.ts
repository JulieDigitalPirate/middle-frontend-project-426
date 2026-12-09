import "./monitoring.js";
import * as Sentry from "@sentry/node";
import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import path from "node:path";
import { Value } from "@sinclair/typebox/value";
import { connectDatabase } from "./db.js";
import { schema, components } from "./generated/schema.js";
import fastifyCookie from "@fastify/cookie";
import { registerAuth } from "./auth.js";
import { registerCatalog } from "./catalog.js";
import { registerHome } from "./home.js";
import { registerOrders } from "./orders.js";

const app = Fastify({
  logger: true,
  trustProxy: true,
  ajv: {
    customOptions: {
      keywords: ["x-in"],
    },
  },
});

app.setErrorHandler((error, request, reply) => {
  const err = error as Error & { statusCode?: number };
  const status = err.statusCode ?? 500;

  if (status >= 500) {
    Sentry.captureException(error);
    request.log.error(error);
  }

  return reply.code(status).send({
    message: status >= 500
      ? "Internal Server Error"
      : err.message,
  });
});

const db = await connectDatabase();
await app.register(fastifyCookie);
registerAuth(app, db);
registerCatalog(app, db);
registerHome(app, db);
registerOrders(app, db);

app.addHook("onClose", async () => {
  await db.end();
});

app.get(
  "/api/health",
  {
    schema: {
      response: {
        200: schema["/api/health"].GET.data,
        500: components.schemas.ApiError,
      },
    },
  },
  async () => {
    await db.query("SELECT 1");

    const result = { status: "ok" };

    if (!Value.Check(schema["/api/health"].GET.data, result)) {
      throw new Error("Invalid health response");
    }

    return result;
  },
);

await app.register(fastifyStatic, {
  root: path.resolve("frontend/dist"),
  prefix: "/",
});

app.setNotFoundHandler((request, reply) => {
  const pathname = request.url.split("?")[0];

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return reply.code(404).send({
      message: "Not found",
    });
  }

  if (request.method === "GET" || request.method === "HEAD") {
    return reply.sendFile("index.html");
  }

  return reply.code(404).send({ message: "Not found" });
});

await app.listen({
  host: "0.0.0.0",
  port: Number(process.env.PORT ?? 3000),
});
