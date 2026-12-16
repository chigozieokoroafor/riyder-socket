import express, { Response, Request } from "express"
import { createServer } from "http";

import cors from "cors"
// import morgan from "morgan";
import { setupSocketServer } from "./src/namespace";
import { SECRETS } from "./src/helpers/util/secrets";
import { NewTripSocketNotificationWorker } from "./src/helpers/jobs/workers";
import { DriverSessionToEndWorker } from "./src/helpers/jobs/driverSessionEnd";

DriverSessionToEndWorker
NewTripSocketNotificationWorker

const app = express()
app.use(cors(
    { origin: "*" }
))
app.use(express.urlencoded())
app.use(express.json())

// app.use(morgan("dev"));




const httpServer = createServer(app)

setupSocketServer(httpServer)

httpServer.listen(SECRETS.PORT, () => {
    console.log("running on ", SECRETS.PORT)
})

const FORCE_EXIT_TIMEOUT = 10_000;

async function shutdown(signal: string) {

  console.log(`[SERVER] ${signal} received`);

  const timeout = setTimeout(() => {
    console.error("[SERVER] Forced shutdown");
    process.exit(0);
  }, FORCE_EXIT_TIMEOUT);

  httpServer.close(async () => {

    clearTimeout(timeout);

    // await WorkerManager.ShutDownAllWorkers();
    // await prisma.$disconnect();
    // await redis.quit();

    console.log("[SERVER] Shutdown complete");

    process.exit(0);

  });

}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
