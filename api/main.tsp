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
