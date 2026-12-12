
import cors from "cors";
import env from "./env.js";

const allowedOrigins = new Set(
  [env.CLIENT_URL, env.FRONTEND_URL]
    .filter(Boolean)
    .map((url) => url.replace(/\/+$/, ""))
);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin.replace(/\/+$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

const corsMiddleware = cors(corsOptions);

export default corsMiddleware; 
