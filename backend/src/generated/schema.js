/* eslint eslint-comments/no-unlimited-disable: off */
/* eslint-disable */
// This document was generated automatically by openapi-box

/**
 * @typedef {import('@sinclair/typebox').TSchema} TSchema
 */

/**
 * @template {TSchema} T
 * @typedef {import('@sinclair/typebox').Static<T>} Static
 */

/**
 * @typedef {import('@sinclair/typebox').SchemaOptions} SchemaOptions
 */

/**
 * @typedef {{
 *  [Path in keyof typeof schema]: {
 *    [Method in keyof typeof schema[Path]]: {
 *      [Prop in keyof typeof schema[Path][Method]]: typeof schema[Path][Method][Prop] extends TSchema ?
 *        Static<typeof schema[Path][Method][Prop]> :
 *        undefined
 *    }
 *  }
 * }} SchemaType
 */

/**
 * @typedef {{
 *  [ComponentType in keyof typeof _components]: {
 *    [ComponentName in keyof typeof _components[ComponentType]]: typeof _components[ComponentType][ComponentName] extends TSchema ?
 *      Static<typeof _components[ComponentType][ComponentName]> :
 *      undefined
 *  }
 * }} ComponentType
 */

import { Type as T, TypeRegistry, Kind, CloneType } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

/**
 * @typedef {{
 *  [Kind]: 'Binary'
 *  static: string | File | Blob | Uint8Array
 *  anyOf: [{
 *    type: 'object',
 *    additionalProperties: true
 *  }, {
 *    type: 'string',
 *    format: 'binary'
 *  }]
 * } & TSchema} TBinary
 */

/**
 * @returns {TBinary}
 */
const Binary = () => {
  /**
   * @param {TBinary} schema
   * @param {unknown} value
   * @returns {boolean}
   */
  function BinaryCheck(schema, value) {
    const type = Object.prototype.toString.call(value)
    return (
      type === '[object Blob]' ||
      type === '[object File]' ||
      type === '[object String]' ||
      type === '[object Uint8Array]'
    )
  }

  if (!TypeRegistry.Has('Binary')) TypeRegistry.Set('Binary', BinaryCheck)

  return /** @type {TBinary} */ ({
    anyOf: [
      {
        type: 'object',
        additionalProperties: true
      },
      {
        type: 'string',
        format: 'binary'
      }
    ],
    [Kind]: 'Binary'
  })
}

const ComponentsSchemasUser = T.Object({
  id: T.Integer({ format: 'int32' }),
  email: T.String()
})
const ComponentsSchemasApiError = T.Object({
  message: T.String()
})
const ComponentsSchemasAuthInput = T.Object({
  email: T.String({ minLength: 1, maxLength: 254, format: 'email' }),
  password: T.String({ minLength: 1, maxLength: 128 })
})
const ComponentsSchemasCategory = T.Object({
  slug: T.String(),
  name: T.String()
})
const ComponentsSchemasHealthResponse = T.Object({
  status: T.Literal('ok')
})
const ComponentsSchemasDeliveryMethod = T.Union([
  T.Literal('delivery'),
  T.Literal('pickup')
])
const ComponentsSchemasMoney = T.Integer({ format: 'int32', minimum: 0 })
const ComponentsSchemasOrderLine = T.Object({
  productId: T.Integer({ format: 'int32' }),
  name: T.String(),
  price: CloneType(ComponentsSchemasMoney),
  quantity: T.Integer({ format: 'int32' })
})
const ComponentsSchemasOrder = T.Object({
  id: T.Integer({ format: 'int32' }),
  status: T.Literal('paid'),
  createdAt: T.String(),
  method: CloneType(ComponentsSchemasDeliveryMethod),
  name: T.String(),
  phone: T.String(),
  address: T.Union([T.Null(), T.String()]),
  items: T.Array(CloneType(ComponentsSchemasOrderLine)),
  total: CloneType(ComponentsSchemasMoney)
})
const ComponentsSchemasProblemProduct = T.Object({
  productId: T.Integer({ format: 'int32' }),
  message: T.String()
})
const ComponentsSchemasOrderConflict = T.Object({
  message: T.String(),
  problems: T.Array(CloneType(ComponentsSchemasProblemProduct))
})
const ComponentsSchemasOrderInputItem = T.Object({
  productId: T.Integer({ format: 'int32', minimum: 1 }),
  quantity: T.Integer({ format: 'int32', minimum: 1 })
})
const ComponentsSchemasCreateOrderInput = T.Object({
  items: T.Array(CloneType(ComponentsSchemasOrderInputItem), { minItems: 1 }),
  method: CloneType(ComponentsSchemasDeliveryMethod),
  name: T.String({ minLength: 1, maxLength: 200 }),
  phone: T.String({ minLength: 5, maxLength: 30 }),
  address: T.Optional(T.String({ maxLength: 500 }))
})
const ComponentsSchemasProduct = T.Object({
  id: T.Integer({ format: 'int32' }),
  name: T.String(),
  description: T.String(),
  category: T.String(),
  brand: T.String(),
  price: CloneType(ComponentsSchemasMoney),
  stock: T.Integer({ format: 'int32' }),
  available: T.Boolean(),
  imageUrl: T.Union([T.Null(), T.String()])
})
const ComponentsSchemasProductList = T.Object({
  items: T.Array(CloneType(ComponentsSchemasProduct)),
  total: T.Integer({ format: 'int32' }),
  page: T.Integer({ format: 'int32' }),
  pageSize: T.Integer({ format: 'int32' }),
  totalPages: T.Integer({ format: 'int32' })
})
const ComponentsSchemasPromo = T.Object({
  id: T.Integer({ format: 'int32' }),
  title: T.String(),
  description: T.String(),
  product: CloneType(ComponentsSchemasProduct)
})

const schema = {
  '/api/auth/me': {
    GET: {
      args: T.Void(),
      data: CloneType(ComponentsSchemasUser, {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/auth/signin': {
    POST: {
      args: T.Object({
        body: CloneType(ComponentsSchemasAuthInput, {
          'x-content-type': 'application/json'
        })
      }),
      data: CloneType(ComponentsSchemasUser, {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/auth/signout': {
    POST: {
      args: T.Void(),
      data: T.Any({ 'x-status-code': '204' }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/auth/signup': {
    POST: {
      args: T.Object({
        body: CloneType(ComponentsSchemasAuthInput, {
          'x-content-type': 'application/json'
        })
      }),
      data: CloneType(ComponentsSchemasUser, {
        'x-status-code': '201',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/categories': {
    GET: {
      args: T.Void(),
      data: T.Array(CloneType(ComponentsSchemasCategory), {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/health': {
    GET: {
      args: T.Void(),
      data: CloneType(ComponentsSchemasHealthResponse, {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/orders': {
    POST: {
      args: T.Object({
        body: CloneType(ComponentsSchemasCreateOrderInput, {
          'x-content-type': 'application/json'
        })
      }),
      data: CloneType(ComponentsSchemasOrder, {
        'x-status-code': '201',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasOrderConflict, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    },
    GET: {
      args: T.Void(),
      data: T.Array(CloneType(ComponentsSchemasOrder), {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/orders/{id}': {
    GET: {
      args: T.Object({
        params: T.Object({
          id: T.Integer({ format: 'int32', minimum: 1, 'x-in': 'path' })
        })
      }),
      data: CloneType(ComponentsSchemasOrder, {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/products': {
    GET: {
      args: T.Optional(
        T.Object({
          query: T.Optional(
            T.Object({
              category: T.Optional(T.String({ 'x-in': 'query' })),
              minPrice: T.Optional(
                CloneType(ComponentsSchemasMoney, { 'x-in': 'query' })
              ),
              maxPrice: T.Optional(
                CloneType(ComponentsSchemasMoney, { 'x-in': 'query' })
              ),
              available: T.Optional(T.Boolean({ 'x-in': 'query' })),
              search: T.Optional(T.String({ 'x-in': 'query' })),
              page: T.Optional(
                T.Integer({ format: 'int32', minimum: 1, 'x-in': 'query' })
              ),
              pageSize: T.Optional(
                T.Integer({
                  format: 'int32',
                  minimum: 1,
                  maximum: 50,
                  'x-in': 'query'
                })
              )
            })
          )
        })
      ),
      data: CloneType(ComponentsSchemasProductList, {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/products/{id}': {
    GET: {
      args: T.Object({
        params: T.Object({
          id: T.Integer({ format: 'int32', minimum: 1, 'x-in': 'path' })
        })
      }),
      data: CloneType(ComponentsSchemasProduct, {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  },
  '/api/promos': {
    GET: {
      args: T.Void(),
      data: T.Array(CloneType(ComponentsSchemasPromo), {
        'x-status-code': '200',
        'x-content-type': 'application/json'
      }),
      error: T.Union([
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '400',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '401',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '403',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '404',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '409',
          'x-content-type': 'application/json'
        }),
        CloneType(ComponentsSchemasApiError, {
          'x-status-code': '500',
          'x-content-type': 'application/json'
        })
      ])
    }
  }
}

const _components = {
  schemas: {
    ApiError: CloneType(ComponentsSchemasApiError),
    AuthInput: CloneType(ComponentsSchemasAuthInput),
    Category: CloneType(ComponentsSchemasCategory),
    CreateOrderInput: CloneType(ComponentsSchemasCreateOrderInput),
    DeliveryMethod: CloneType(ComponentsSchemasDeliveryMethod),
    HealthResponse: CloneType(ComponentsSchemasHealthResponse),
    Money: CloneType(ComponentsSchemasMoney, { 'x-in': 'query' }),
    Order: CloneType(ComponentsSchemasOrder),
    OrderConflict: CloneType(ComponentsSchemasOrderConflict),
    OrderInputItem: CloneType(ComponentsSchemasOrderInputItem),
    OrderLine: CloneType(ComponentsSchemasOrderLine),
    ProblemProduct: CloneType(ComponentsSchemasProblemProduct),
    Product: CloneType(ComponentsSchemasProduct),
    ProductList: CloneType(ComponentsSchemasProductList),
    Promo: CloneType(ComponentsSchemasPromo),
    User: CloneType(ComponentsSchemasUser)
  }
}

export { schema, _components as components }
