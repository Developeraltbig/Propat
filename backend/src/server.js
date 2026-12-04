// backend/src/server.js
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";

async function bootstrap() {
  try {
    const storage = await connectDatabase();
    app.listen(env.port, env.host, () => {
      console.log(
        `ProPat API listening at http://${env.host}:${env.port} [${storage.mode}]`,
      );
    });
  } catch (err) {
    console.error("Backend startup failed:", err.message);
    process.exit(1);
  }
}

bootstrap();
