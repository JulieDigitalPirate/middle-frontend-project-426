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
const ComponentsSchemasHealthResponse = T.Object({
  status: T.Literal('ok')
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
  }
}

const _components = {
  schemas: {
    ApiError: CloneType(ComponentsSchemasApiError),
    AuthInput: CloneType(ComponentsSchemasAuthInput),
    HealthResponse: CloneType(ComponentsSchemasHealthResponse),
    Money: T.Integer({ format: 'int32', minimum: 0 }),
    User: CloneType(ComponentsSchemasUser)
  }
}

export { schema, _components as components }
