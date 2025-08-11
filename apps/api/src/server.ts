import { createServer } from "http";
import { app } from "./app.js";
import { config } from "./config/index.js";
import { connectDB } from "./db/connection.js";

(async () => {
  await connectDB(config.mongoUri);
  const server = createServer(app);
  server.listen(config.port, () => {
    console.log(`API listening on http://localhost:${config.port}`);
  });
})();
