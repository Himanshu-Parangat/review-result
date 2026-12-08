import { Hono } from "hono";
import { setupDocs } from "./modules/docs";
import { healthRoute } from "./modules/health";

const apiRoutes = new Hono({ strict: false }).route("/", healthRoute);

const app = new Hono({ strict: false }).route("/", apiRoutes).route("/", setupDocs(apiRoutes));

type AppType = typeof app;

export { type AppType, app };
