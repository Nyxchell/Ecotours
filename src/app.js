import Server from "./server/server.js";
import dotenv from "dotenv";

dotenv.config();

const server = new Server();
server.listen();
