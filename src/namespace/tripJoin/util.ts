import { Socket } from "socket.io";
import { prisma } from "../../helpers/db/client";
import { object, string } from "yup";



export const MapDTO = object(
  {
    name: string().optional(),
    longitude: string().required("Missing value of longitude"),
    latitude: string().required("Missing value of latitude"),
    sourceUid: string().required("MIssing value of source identifier.")
  }
)

export type TMapDTO = typeof MapDTO.__outputType;

export const GetRiderActiveTripDTO = object(
    {
        driverUid: string().required("Missing value of driver identifier")
    }
)

export type TGetRiderActiveTripDTO = typeof GetRiderActiveTripDTO.__outputType;


export const SOCKET_EVENTS = {
  locationRequest: "LOCATION_REQUEST",
  locationSend: "LOCATION_SENT",
  error: "ERROR",
  disconnect: "disconnect",
  newJoin: "NEW_JOIN",
  sessionStart: "SESSION_START",
  sessionStartResp: "SESSION_START_RESP",
  sessionEnd: "SESSION_END",
  sessionEndResp: "SESSION_END_RESP"
}

export async function createMapLocationRecord(dto: TMapDTO) {
  return await prisma.$executeRaw`
    INSERT INTO "Map" (
      "name",
      "sourceUid",
      "longitude",
      "latitude",
      "location",
      "createdAt",
      "updatedAt"
    )
    VALUES (
      ${dto.name},
      ${dto.sourceUid},
      ${dto.longitude},
      ${dto.latitude},
      ST_SetSRID(
        ST_MakePoint(${dto.longitude}, ${dto.latitude}),
        4326
      )::geography,
      ${new Date()},
      ${new Date()}
    )
  `;

}

export async function getRiderActiveTrip(dto: TGetRiderActiveTripDTO) {
    const history = await prisma.driverLinkedSession.findFirst(
        {
            where: {
                driverUid: dto.driverUid,
                endedAt: null
            },
            include: {
                driverActiveTrips: {
                    where: {
                        status: 0
                    },
                    include: { stopLocation: true }
                },
                // trips: true,
                _count: {
                    select: {
                        trips: true,
                        driverActiveTrips: {
                            where: {
                                status: 0
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        }
    )

    return history
}

export function getRiderActiveTripDetailDAO(data: Awaited<ReturnType<typeof getRiderActiveTrip>>) {

    if (!data) {
        return {}
    }

    let durationString = "0 seconds ago"

    let actualDurationMinutes = ((data?.endedAt || new Date()).getTime() - (data?.createdAt!).getTime()) / (1000 * 60) //value fist in milliseconds then in minutes

    if (actualDurationMinutes < 60) {
        durationString = `${Math.ceil(actualDurationMinutes)} minutes ago`
    } else {
        actualDurationMinutes = Math.ceil(actualDurationMinutes / 60) // to get hours

        durationString = `${Math.ceil(actualDurationMinutes)} hours ago`
    }

    return {
        sessionUid: data?.uid,
        duration: actualDurationMinutes,
        durationString,
        startTime: data?.createdAt || new Date(),
        endedAt: data?.endedAt!,
        stopsCount: data?._count.driverActiveTrips,
        passengerCount: data?.driverActiveTrips.reduce((sum, current) => { return sum + current.passengerCount || 0 }, 0),
        stops: data?.driverActiveTrips.map(i => {
            return {
                stopLocationUid: i.stopLocationUid,
                passengerCount: i.passengerCount,
                locationName: i.stopLocation.name
            }
        })
    }
}

