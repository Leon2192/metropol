import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { JsonErrorFilter } from "./filters/json-error.filter";

const express = require("express");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();


function obtenerRutaFrontend(): string | null {
  const rutasCandidatas = [
    process.env.FRONTEND_DIR,
    path.resolve(process.cwd(), "frontend"),
    path.resolve(process.cwd(), "../frontend"),
  ];

  for (let i = 0; i < rutasCandidatas.length; i += 1) {
    const ruta = rutasCandidatas[i];
    if (typeof ruta === "string" && ruta !== "" && fs.existsSync(ruta)) {
      return ruta;
    }
  }

  return null;
}


function publicarFrontend(app: {
  getHttpAdapter: () => { getInstance: () => any };
}): void {
  const expressApp = app.getHttpAdapter().getInstance();
  const rutaFrontend = obtenerRutaFrontend();

  if (!rutaFrontend) {
    return;
  }

  expressApp.use(express.static(rutaFrontend));
  expressApp.get("/", function (_req: any, res: any) {
    res.sendFile(path.join(rutaFrontend, "index.html"));
  });
}


function configurarBodyParser(app: {
  getHttpAdapter: () => { getInstance: () => any };
}): void {
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.use(express.text({ type: "*/*" }));

  expressApp.use(function (req: any, res: any, next: any) {
    const contentType = typeof req.headers["content-type"] === "string"
      ? req.headers["content-type"]
      : "";
    const esJson = contentType.indexOf("application/json") !== -1;

    if (!esJson) {
      next();
      return;
    }

    if (typeof req.body !== "string" || req.body === "") {
      req.body = {};
      next();
      return;
    }

    try {
      req.body = JSON.parse(req.body);
      next();
    } catch (error) {
      res.status(400).json({ mensaje: "Error procesando datos" });
    }
  });
}


async function bootstrap(): Promise<void> {
  const port = Number(process.env.PORT || 3000);
  const corsOrigin = process.env.CORS_ORIGIN || "*";
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.enableCors({ origin: corsOrigin });
  configurarBodyParser(app);
  publicarFrontend(app);
  app.useGlobalFilters(new JsonErrorFilter());
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log("Backend escuchando en http://localhost:" + port);
}

bootstrap();
