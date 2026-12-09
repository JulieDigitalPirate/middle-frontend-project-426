import "@typespec/http";
import "@typespec/openapi";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service(#{ title: "PC Shop API" })
namespace PcShop;

@doc("Денежная сумма в целых рублях")
@minValue(0)
scalar Money extends int32;

@doc("Общий формат ошибки API")
model ApiError {
  message: string;
}

@error
model ErrorResponse {
  @statusCode statusCode: 400 | 401 | 403 | 404 | 409 | 500;
  @body body: ApiError;
}

model HealthResponse {
  status: "ok";
}

@route("/api/health")
@get
@operationId("getHealth")
op getHealth(): HealthResponse | ErrorResponse;
model AuthInput {
  @format("email")
  @minLength(1)
  @maxLength(254)
  email: string;

  @minLength(1)
  @maxLength(128)
  password: string;
}

model User {
  id: int32;
  email: string;
}

@route("/api/auth/signup")
@post
@operationId("signup")
op signup(@body body: AuthInput): {
  @statusCode statusCode: 201;
  @body body: User;
} | ErrorResponse;

@route("/api/auth/signin")
@post
@operationId("signin")
op signin(@body body: AuthInput): User | ErrorResponse;

@route("/api/auth/signout")
@post
@operationId("signout")
op signout(): {
  @statusCode statusCode: 204;
} | ErrorResponse;

@route("/api/auth/me")
@get
@operationId("getCurrentUser")
op getCurrentUser(): User | ErrorResponse;
