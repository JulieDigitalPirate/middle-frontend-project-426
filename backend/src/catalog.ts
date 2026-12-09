import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { schema, components } from "./generated/schema.js";
import type { Static } from "@sinclair/typebox";

const querySchema =
  schema["/api/products"].GET.args.properties.query;

const errorSchema = components.schemas.ApiError;

type CatalogQuery = Static<typeof querySchema>;

export function registerCatalog(
  app: FastifyInstance,
  db: Pool,
) {
  app.get("/api/categories", {
    schema: {
      response: {
        200: schema["/api/categories"].GET.data,
        500: errorSchema,
      },
    },
  }, async () => {
    const { rows } = await db.query(
      "SELECT slug, name FROM categories ORDER BY name",
    );

    return rows;
  });

  app.get<{ Querystring: CatalogQuery }>("/api/products", {
    schema: {
      querystring: querySchema,
      response: {
        200: components.schemas.ProductList,
        400: errorSchema,
        500: errorSchema,
      },
    },
  }, async (request, reply) => {
    const {
      category,
      minPrice,
      maxPrice,
      available,
      search,
      page = 1,
      pageSize = 12,
    } = request.query;

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      return reply.code(400).send({
        message: "Минимальная цена больше максимальной",
      });
    }

    const conditions: string[] = [];
    const values: (string | number)[] = [];

    function addCondition(
      condition: string,
      value: string | number,
    ) {
      values.push(value);
      conditions.push(
        condition.replace("?", `$${values.length}`),
      );
    }

    if (category) {
      addCondition("category = ?", category);
    }

    if (minPrice !== undefined) {
      addCondition("price >= ?", minPrice);
    }

    if (maxPrice !== undefined) {
      addCondition("price <= ?", maxPrice);
    }

    if (available === true) {
      conditions.push("stock > 0");
    }

    if (search?.trim()) {
      addCondition(
        "POSITION(LOWER(?) IN LOWER(name)) > 0",
        search.trim(),
      );
    }

    const where = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const countResult = await db.query(
      `SELECT COUNT(*) AS total FROM products ${where}`,
      values,
    );

    const total = Number(countResult.rows[0].total);
    const offset = (page - 1) * pageSize;

    const { rows } = await db.query(
      `SELECT
         id,
         name,
         description,
         category,
         brand,
         price,
         stock,
         stock > 0 AS available,
         image_url AS "imageUrl"
       FROM products
       ${where}
       ORDER BY id
       LIMIT $${values.length + 1}
       OFFSET $${values.length + 2}`,
      [...values, pageSize, offset],
    );

    return {
      items: rows,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  });

  app.get<{ Params: { id: number } }>("/api/products/:id", {
    schema: {
      params: schema["/api/products/{id}"].GET.args.properties.params,
      response: {
        200: components.schemas.Product,
        400: errorSchema,
        404: errorSchema,
        500: errorSchema,
      },
    },
  }, async (request, reply) => {
    const { rows } = await db.query(
      `SELECT
         id,
         name,
         description,
         category,
         brand,
         price,
         stock,
         stock > 0 AS available,
         image_url AS "imageUrl"
       FROM products
       WHERE id = $1`,
      [request.params.id],
    );

    if (!rows[0]) {
      return reply.code(404).send({
        message: "Товар не найден",
      });
    }

    return rows[0];
  });
}
