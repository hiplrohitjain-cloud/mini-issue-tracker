
import cors from "cors";
import env from "./env.js";

const corsOptions = {
  origin: env.CLIENT_URL,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

const corsMiddleware = cors(corsOptions);

export default corsMiddleware;
