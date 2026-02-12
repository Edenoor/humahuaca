import express from "express";
import cors from "cors";
import { suppliersRouter } from "./modules/suppliers/suppliers.route";
import { productsRouter } from "./modules/products/products.route";
import { errorHandler } from "./middlewares/errorHandler";
import { clientsRouter } from "./modules/clients/clients.routes";
import { vendorsRouter } from "./modules/vendors/vendors.routes";
import { stockRouter } from "./modules/stock/stock.routes";
import { batchesRouter } from "./modules/batches/batches.routes";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "humahuaca-server" });
});

app.use("/api/suppliers", suppliersRouter);
app.use("/api/products", productsRouter);
app.use("/api/clients", clientsRouter);
app.use("/api/vendors", vendorsRouter);
app.use("/api/stock", stockRouter);
app.use("/api/batches", batchesRouter);
app.use(errorHandler);
