import Fastify from "fastify";
import fastifyStatic from "@fastify/static";
import path from "node:path";
import { connectDatabase } from "./db.js";

const app = Fastify({ logger: true });
const db = await connectDatabase();

app.addHook("onClose", async () => {
  await db.end();
});

app.get("/api/health", async () => {
  await db.query("SELECT 1");
  return { status: "ok" };
});

app.get("/api/products", async () => {
  const { rows } = await db.query(
    "SELECT * FROM products ORDER BY id",
  );

  return rows;
});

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
