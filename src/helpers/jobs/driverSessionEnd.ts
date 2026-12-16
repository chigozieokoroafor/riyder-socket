import { Job, Worker } from "bullmq";
import { socketMap } from "./workers";
import { SOCKET_EVENTS } from "../../namespace/tripJoin/util";
import { redisConnection } from "../db/redis";

export const DriverSessionToEndWorker = new Worker(
    "DriverSessionToEnd",
    async (job: Job) => {
        console.log(`Processing job ${job.id} for driver session end...`);

        const { driverUid, sessionId } = job.data;

        const mappedSocket = socketMap.get(driverUid)

        console.log("socker map ===> ", mappedSocket )

        mappedSocket?.emit(SOCKET_EVENTS.sessionEnd, {
            driverUid, 
            sessionId
        })

        console.log(`Successfully processed driver session end worker for driver: ${driverUid}`);
    },
    {
        connection: redisConnection
    }
);

DriverSessionToEndWorker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed for DRIVER SESSION END WORKER with error:`, err);
});