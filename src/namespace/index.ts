import { Server as SocketServer } from "socket.io"
import { Server as HTTPServer } from "http"
import { TripNamespace } from "./tripJoin"

export function setupSocketServer(httpServer: HTTPServer) {
    const io = new SocketServer(httpServer, {
        cors: {
            origin: "*",
            credentials: true,
            methods: ["GET", "POST", "PUT", "DELETE"]

        },
        pingInterval: 5000,
        pingTimeout: 10000
    })

    console.log("SOCKET SERVER ==> SETUP")

    const trip = io.of("/monitor-trip")

    TripNamespace(trip)

    return io

    
}