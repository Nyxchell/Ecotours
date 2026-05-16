import express from "express";
import router from "../routes/a.router.js";
import cors from "cors";
import colors from "colors";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "../../swagger/swagger.js";
import { buildResponse } from "../utils/response.util.js";
import fileUpload from "express-fileupload";
import { PruneTimestampsMiddleware } from "../middlewares/pruneTimestamps.js";

class Server {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 3000;
    this.prefix = "/api";
    this.middlewares();
    this.routes();
    this.handleErrors();
  }

  middlewares() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static("./src/public"));
    this.app.use(fileUpload());
    this.app.use(PruneTimestampsMiddleware);

    this.app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    console.log("");
    console.log(
      "📋 Swagger UI available at " +
        ("http://localhost:" + this.port + "/api-docs").green
    );
  }

  routes() {
    this.app.use(this.prefix, router);
  }

  handleErrors() {
    this.app.use((err, req, res, next) => {
      let response;

      if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        response = buildResponse(err.status, "Invalid JSON", null);
      } else {
        response = buildResponse(500, "Internal server error", null);
      }

      console.error(err);
      res.status(response.status).json(response);
    });
  }

  listen() {
    this.app.listen(this.port, () => {
      console.log("🚀 Server running on port " + this.port);
    });
  }
}

export default Server;
