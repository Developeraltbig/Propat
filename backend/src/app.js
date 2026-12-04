// backend/src/app.js
import express from "express";
import cors from "cors";
import path from "node:path";
import apiRoutes from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.use("/api", apiRoutes);
app.use("/api/*", notFoundHandler);

const frontendDist = path.resolve(process.cwd(), "../frontend/dist");
app.use(express.static(frontendDist));

app.get(["/", "/workspace"], (_req, res, next) => {
  res.sendFile(path.join(frontendDist, "index.html"), (err) => {
    if (err) next();
  });
});

app.use(errorHandler);
export default app;
