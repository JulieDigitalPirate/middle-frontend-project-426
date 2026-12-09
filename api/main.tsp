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
model Category {
  slug: string;
  name: string;
}

model Product {
  id: int32;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: Money;
  stock: int32;
  available: boolean;
  imageUrl: string | null;
}

model ProductList {
  items: Product[];
  total: int32;
  page: int32;
  pageSize: int32;
  totalPages: int32;
}

@route("/api/categories")
@get
@operationId("getCategories")
op getCategories(): Category[] | ErrorResponse;

@route("/api/products")
@get
@operationId("getProducts")
op getProducts(
  @query category?: string,
  @query minPrice?: Money,
  @query maxPrice?: Money,
  @query available?: boolean,
  @query search?: string,
  @query @minValue(1) page?: int32,
  @query @minValue(1) @maxValue(50) pageSize?: int32
): ProductList | ErrorResponse;
model Promo {
  id: int32;
  title: string;
  description: string;
  product: Product;
}

@route("/api/promos")
@get
@operationId("getPromos")
op getPromos(): Promo[] | ErrorResponse;

@route("/api/products/{id}")
@get
@operationId("getProduct")
op getProduct(@path @minValue(1) id: int32):
  Product | ErrorResponse;
enum DeliveryMethod {
  delivery,
  pickup,
}

model OrderInputItem {
  @minValue(1)
  productId: int32;

  @minValue(1)
  quantity: int32;
}

model CreateOrderInput {
  @minItems(1)
  items: OrderInputItem[];

  method: DeliveryMethod;

  @minLength(1)
  @maxLength(200)
  name: string;

  @minLength(5)
  @maxLength(30)
  phone: string;

  @maxLength(500)
  address?: string;
}

model OrderLine {
  productId: int32;
  name: string;
  price: Money;
  quantity: int32;
}

model Order {
  id: int32;
  status: "paid";
  createdAt: string;
  method: DeliveryMethod;
  name: string;
  phone: string;
  address: string | null;
  items: OrderLine[];
  total: Money;
}

model ProblemProduct {
  productId: int32;
  message: string;
}

model OrderConflict {
  message: string;
  problems: ProblemProduct[];
}

@error
model OrderConflictResponse {
  @statusCode statusCode: 409;
  @body body: OrderConflict;
}

@error
model OrderErrorResponse {
  @statusCode statusCode: 400 | 401 | 403 | 404 | 500;
  @body body: ApiError;
}

@route("/api/orders")
@post
@operationId("createOrder")
op createOrder(
  @body body: CreateOrderInput
): {
  @statusCode statusCode: 201;
  @body body: Order;
} | OrderConflictResponse | OrderErrorResponse;

@route("/api/orders")
@get
@operationId("getOrders")
op getOrders(): Order[] | ErrorResponse;

@route("/api/orders/{id}")
@get
@operationId("getOrder")
op getOrder(
  @path @minValue(1) id: int32
): Order | ErrorResponse;
