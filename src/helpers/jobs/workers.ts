import { Job, Worker } from "bullmq";
import { redisConnection } from "../db/redis";

import { SOCKET_EVENTS } from "../../namespace/tripJoin/util";
import { Socket } from "socket.io";

export const intervalMap = new Map<string, ReturnType<typeof setInterval>>()
export const socketMap = new Map<string, Socket>()

export const NewTripSocketNotificationWorker = new Worker(
    "NewTripSocketNotification",
    async (job: Job) => {
        console.log(`Processing job ${job.id} for new trip socket notification...`);

        const { driverUid, stopLocationUid, locationName, count } = job.data;

        const mappedSocket = socketMap.get(driverUid)

        // console.log("MAPPED SOCKET ===> ", mappedSocket)

        mappedSocket?.emit(SOCKET_EVENTS.newJoin, {
            stopLocationUid: stopLocationUid,
            passengerCount: count,
            locationName: locationName
        })

        console.log(`Successfully processed new trip notificationworker for driver: ${driverUid}`);
    },
    {
        connection: redisConnection
    }
);

NewTripSocketNotificationWorker.on("failed", (job, err) => {
    console.error(`Job ${job?.id} failed with error:`, err);
});