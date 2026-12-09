import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import type { Static } from "@sinclair/typebox";
import { schema, components } from "./generated/schema.js";
import { getAuthenticatedUser } from "./auth.js";

const inputSchema = components.schemas.CreateOrderInput;
const errorSchema = components.schemas.ApiError;

type CreateOrderInput = Static<typeof inputSchema>;

type OrderProduct = {
  id: number;
  name: string;
  price: number;
  stock: number;
};

const orderSelect = `
  SELECT
    o.id,
    o.status,
    o.created_at AS "createdAt",
    o.method,
    o.recipient_name AS name,
    o.phone,
    o.address,
    o.total,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object(
            'productId', oi.product_id,
            'name', oi.product_name,
            'price', oi.price,
            'quantity', oi.quantity
          )
          ORDER BY oi.id
        )
        FROM order_items oi
        WHERE oi.order_id = o.id
      ),
      '[]'::json
    ) AS items
  FROM orders o
`;

export function registerOrders(
  app: FastifyInstance,
  db: Pool,
) {
  app.post<{ Body: CreateOrderInput }>("/api/orders", {
    schema: {
      body: inputSchema,
      response: {
        201: components.schemas.Order,
        400: errorSchema,
        401: errorSchema,
        409: components.schemas.OrderConflict,
        500: errorSchema,
      },
    },
  }, async (request, reply) => {
    const user = await getAuthenticatedUser(request, db);

    if (!user) {
      return reply.code(401).send({
        message: "Необходимо войти в аккаунт",
      });
    }

    const {
      items,
      method,
      name,
      phone,
      address,
    } = request.body;

    if (!items.length) {
      return reply.code(400).send({
        message: "Корзина пуста",
      });
    }

    if (!name.trim() || !phone.trim()) {
      return reply.code(400).send({
        message: "Укажите имя и телефон",
      });
    }

    if (method === "delivery" && !address?.trim()) {
      return reply.code(400).send({
        message: "Укажите адрес доставки",
      });
    }

    // Объединяем повторяющиеся идентификаторы товаров.
    const quantities = new Map<number, number>();

    for (const item of items) {
      const quantity =
        (quantities.get(item.productId) ?? 0) +
        item.quantity;

      if (
        !Number.isSafeInteger(quantity) ||
        quantity > 2147483647
      ) {
        return reply.code(400).send({
          message: "Некорректное количество товара",
        });
      }

      quantities.set(item.productId, quantity);
    }

    const productIds = [...quantities.keys()].sort(
      (a, b) => a - b,
    );

    const client = await db.connect();

    try {
      await client.query("BEGIN");

      const { rows: products } =
        await client.query<OrderProduct>(
          `SELECT id, name, price, stock
           FROM products
           WHERE id = ANY($1::int[])
           ORDER BY id
           FOR UPDATE`,
          [productIds],
        );

      const problems: {
        productId: number;
        message: string;
      }[] = [];

      for (const [productId, quantity] of quantities) {
        const product = products.find(
          (item) => item.id === productId,
        );

        if (!product) {
          problems.push({
            productId,
            message: "Товар не найден",
          });
        } else if (product.stock < quantity) {
          problems.push({
            productId,
            message:
              `${product.name}: недостаточно товара в наличии`,
          });
        }
      }

      if (problems.length > 0) {
        await client.query("ROLLBACK");

        return reply.code(409).send({
          message: "Не удалось оформить заказ",
          problems,
        });
      }

      const total = products.reduce(
        (sum, product) =>
          sum +
          product.price *
            (quantities.get(product.id) ?? 0),
        0,
      );

      if (
        !Number.isSafeInteger(total) ||
        total > 2147483647
      ) {
        await client.query("ROLLBACK");

        return reply.code(400).send({
          message: "Слишком большая сумма заказа",
        });
      }

      const orderResult = await client.query(
        `INSERT INTO orders (
           user_id,
           method,
           recipient_name,
           phone,
           address,
           total
         )
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id`,
        [
          user.id,
          method,
          name.trim(),
          phone.trim(),
          method === "delivery"
            ? address?.trim()
            : null,
          total,
        ],
      );

      const orderId = orderResult.rows[0].id;

      for (const product of products) {
        const quantity = quantities.get(product.id)!;

        await client.query(
          `INSERT INTO order_items (
             order_id,
             product_id,
             product_name,
             price,
             quantity
           )
           VALUES ($1, $2, $3, $4, $5)`,
          [
            orderId,
            product.id,
            product.name,
            product.price,
            quantity,
          ],
        );

        await client.query(
          `UPDATE products
           SET stock = stock - $1
           WHERE id = $2`,
          [quantity, product.id],
        );
      }

      const result = await client.query(
        `${orderSelect}
         WHERE o.id = $1 AND o.user_id = $2`,
        [orderId, user.id],
      );

      await client.query("COMMIT");

      return reply.code(201).send(result.rows[0]);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  });

  app.get("/api/orders", {
    schema: {
      response: {
        200: schema["/api/orders"].GET.data,
        401: errorSchema,
        500: errorSchema,
      },
    },
  }, async (request, reply) => {
    const user = await getAuthenticatedUser(request, db);

    if (!user) {
      return reply.code(401).send({
        message: "Необходимо войти в аккаунт",
      });
    }

    const { rows } = await db.query(
      `${orderSelect}
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC, o.id DESC`,
      [user.id],
    );

    return rows;
  });

  app.get<{ Params: { id: number } }>("/api/orders/:id", {
    schema: {
      params:
        schema["/api/orders/{id}"].GET.args.properties.params,
      response: {
        200: components.schemas.Order,
        400: errorSchema,
        401: errorSchema,
        404: errorSchema,
        500: errorSchema,
      },
    },
  }, async (request, reply) => {
    const user = await getAuthenticatedUser(request, db);

    if (!user) {
      return reply.code(401).send({
        message: "Необходимо войти в аккаунт",
      });
    }

    const { rows } = await db.query(
      `${orderSelect}
       WHERE o.id = $1 AND o.user_id = $2`,
      [request.params.id, user.id],
    );

    if (!rows[0]) {
      return reply.code(404).send({
        message: "Заказ не найден",
      });
    }

    return rows[0];
  });
}
