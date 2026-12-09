
import type { FastifyInstance } from "fastify";
import type { Pool } from "pg";
import { schema, components } from "./generated/schema.js";

export function registerHome(
  app: FastifyInstance,
  db: Pool,
) {
  app.get("/api/promos", {
    schema: {
      response: {
        200: schema["/api/promos"].GET.data,
        500: components.schemas.ApiError,
      },
    },
  }, async () => {
    const { rows } = await db.query(`
      SELECT
        promos.id,
        promos.title,
        promos.description,
        json_build_object(
          'id', products.id,
          'name', products.name,
          'description', products.description,
          'category', products.category,
          'brand', products.brand,
          'price', products.price,
          'stock', products.stock,
          'available', products.stock > 0,
          'imageUrl', products.image_url
        ) AS product
      FROM promos
      JOIN products ON products.id = promos.product_id
      WHERE products.stock > 0
      ORDER BY promos.id
    `);

    return rows;
  });
}
