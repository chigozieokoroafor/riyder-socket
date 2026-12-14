import { Namespace, Socket } from "socket.io"
import { createMapLocationRecord, getRiderActiveTrip, getRiderActiveTripDetailDAO, GetRiderActiveTripDTO, MapDTO, SOCKET_EVENTS, TGetRiderActiveTripDTO, TMapDTO } from "./util"
import { socketAuthMiddleware, validateDTO } from "../../helpers/util"
import { HttpStatusCode } from "axios"
import { deleteKey, SCOPE_KEY, setKey } from "../../helpers/db/redis"
import { intervalMap, socketMap } from "../../helpers/jobs/workers"

// create a socket middleware to validate authorizations and authentications



export function TripNamespace(namespace: Namespace) {
    // do a namespace.use() here for socket authentiaction

    namespace.use(socketAuthMiddleware)

    /** 
     * error event structure  = {message: "", statusCode: number}
     * */


    namespace.on("connection", async function (socket: Socket) {

        console.log("CLIENT CONNECTED ===> ", socket.id)

        const key = SCOPE_KEY.socketKey(socket.user?.userProfileUid!)
        await setKey(key, socket.id, 3600)

        const alreadySetInterval = setInterval(function () {
            socket.emit(SOCKET_EVENTS.locationRequest)
        }, 10000)

        console.log("already set ==> ", alreadySetInterval)

        intervalMap.set(socket.id, alreadySetInterval)
        socketMap.set(socket.user?.userProfileUid!, socket)

        socket.on(SOCKET_EVENTS.locationSend, async (d: { longitude: string, latitude: string }) => {
            const sourceUid = socket.user?.userProfileUid

            try {
                const dto = await validateDTO<TMapDTO>(MapDTO, { ...d, sourceUid })

                await createMapLocationRecord(dto)

            } catch (error: any) {
                socket.emit(SOCKET_EVENTS.error, { message: error.message, statusCode: HttpStatusCode.InternalServerError })
            }
        })

        socket.on(SOCKET_EVENTS.sessionStart, async () => {
            const dto = await validateDTO<TGetRiderActiveTripDTO>(GetRiderActiveTripDTO, { driverUid: socket.user?.userProfileUid })

            const data = await getRiderActiveTrip(dto)

            const dao = getRiderActiveTripDetailDAO(data)

            socket.emit(SOCKET_EVENTS.sessionStartResp, dao)
            
        })

        socket.on(SOCKET_EVENTS.disconnect, async () => {
            console.log("DISCONNECTED ===> ", socket.id)
            intervalMap.delete(socket.id)
            socketMap.delete(socket.user?.userProfileUid!)
            const key = SCOPE_KEY.socketKey(socket.user?.userProfileUid!)
            await deleteKey(key)
        })

    })

}