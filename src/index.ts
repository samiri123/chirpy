import express from "express";
import { handlerReadiness } from "./api/readiness.js";
import { errorMiddleware, middlewareLogResponse, middlewareMetricsInc } from "./api/middleware.js";
import { handlerMetrics, handlerResetMetrics } from "./api/metrics.js";
import { handlerValidateChirp } from "./api/validate_chirp.js";

const app = express();
const PORT = 8080;

app.use(express.json()); // This middleware will get us the body of the request automatically
app.use(middlewareLogResponse);
app.use("/app", middlewareMetricsInc, express.static("./src/app"));


app.get("/api/healthz", (req, res, next) => {
  Promise.resolve(handlerReadiness(req, res)).catch(next);
});
app.get("/admin/metrics", (req, res, next) => {
  Promise.resolve(handlerMetrics(req, res)).catch(next);
});
app.post("/admin/reset", (req, res, next) => {
  Promise.resolve(handlerResetMetrics(req, res)).catch(next);
});

app.post("/api/validate_chirp", (req, res, next) => {
  Promise.resolve(handlerValidateChirp(req, res)).catch(next);
});

app.use(errorMiddleware); // This middleware will handle Errors automatically
app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});