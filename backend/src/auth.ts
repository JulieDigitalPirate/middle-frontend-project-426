
import {
  randomBytes,
  createHash,
  scrypt,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import type { Pool } from "pg";
import type { Static } from "@sinclair/typebox";
import { components } from "./generated/schema.js";

const scryptAsync = promisify(scrypt);
const COOKIE_NAME = "session";
const SESSION_TTL = 7 * 24 * 60 * 60;

const authSchema = components.schemas.AuthInput;
const userSchema = components.schemas.User;
const errorSchema = components.schemas.ApiError;

type AuthInput = Static<typeof authSchema>;

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const hash = (await scryptAsync(password, salt, 64)) as Buffer;

  return `${salt}:${hash.toString("hex")}`;
}

async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, hash] = stored.split(":");

  if (!salt || !hash) return false;

  const expected = Buffer.from(hash, "hex");
  const actual = (await scryptAsync(password, salt, 64)) as Buffer;

  return (
    expected.length === actual.length &&
    timingSafeEqual(expected, actual)
  );
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function registerAuth(app: FastifyInstance, db: Pool) {
  async function createSession(
    userId: number,
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    const previousToken = request.cookies[COOKIE_NAME];

    if (previousToken) {
      await db.query(
        "DELETE FROM sessions WHERE token = $1",
        [hashToken(previousToken)],
      );
    }

    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + SESSION_TTL * 1000);

    await db.query(
      `INSERT INTO sessions (token, user_id, expires_at)
       VALUES ($1, $2, $3)`,
      [hashToken(token), userId, expiresAt],
    );

    reply.setCookie(COOKIE_NAME, token, {
      path: "/",
      httpOnly: true,
      secure: request.protocol === "https",
      sameSite: "lax",
      maxAge: SESSION_TTL,
    });
  }

  app.post<{ Body: AuthInput }>("/api/auth/signup", {
    schema: {
      body: authSchema,
      response: {
        201: userSchema,
        400: errorSchema,
        409: errorSchema,
      },
    },
  }, async (request, reply) => {
    const email = request.body.email.trim().toLowerCase();
    const passwordHash = await hashPassword(request.body.password);

    const { rows } = await db.query(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email`,
      [email, passwordHash],
    );

    if (!rows[0]) {
      return reply.code(409).send({
        message: "Пользователь с таким email уже существует",
      });
    }

    const user = rows[0];

    await createSession(user.id, request, reply);

    return reply.code(201).send(user);
  });

  app.post<{ Body: AuthInput }>("/api/auth/signin", {
    schema: {
      body: authSchema,
      response: {
        200: userSchema,
        400: errorSchema,
        401: errorSchema,
      },
    },
  }, async (request, reply) => {
    const email = request.body.email.trim().toLowerCase();

    const { rows } = await db.query(
      "SELECT id, email, password_hash FROM users WHERE email = $1",
      [email],
    );

    const user = rows[0];

    if (
      !user ||
      !(await verifyPassword(request.body.password, user.password_hash))
    ) {
      return reply.code(401).send({
        message: "Неверный email или пароль",
      });
    }

    await createSession(user.id, request, reply);

    return reply.send({
      id: user.id,
      email: user.email,
    });
  });

  app.get("/api/auth/me", {
    schema: {
      response: {
        200: userSchema,
        401: errorSchema,
      },
    },
  }, async (request, reply) => {
    const token = request.cookies[COOKIE_NAME];

    if (!token) {
      return reply.code(401).send({
        message: "Необходимо авторизоваться",
      });
    }

    const { rows } = await db.query(
      `SELECT users.id, users.email
       FROM sessions
       JOIN users ON users.id = sessions.user_id
       WHERE sessions.token = $1
         AND sessions.expires_at > NOW()`,
      [hashToken(token)],
    );

    if (!rows[0]) {
      return reply.code(401).send({
        message: "Необходимо авторизоваться",
      });
    }

    return reply.send(rows[0]);
  });

  app.post("/api/auth/signout", async (request, reply) => {
    const token = request.cookies[COOKIE_NAME];

    if (token) {
      await db.query(
        "DELETE FROM sessions WHERE token = $1",
        [hashToken(token)],
      );
    }

    reply.clearCookie(COOKIE_NAME, { path: "/" });

    return reply.code(204).send();
  });
}
export async function getAuthenticatedUser(
  request: FastifyRequest,
  db: Pool,
) {
  const token = request.cookies[COOKIE_NAME];

  if (!token) {
    return null;
  }

  const { rows } = await db.query(
    `SELECT users.id, users.email
     FROM sessions
     JOIN users ON users.id = sessions.user_id
     WHERE sessions.token = $1
       AND sessions.expires_at > NOW()`,
    [hashToken(token)],
  );

  return rows[0] ?? null;
}
