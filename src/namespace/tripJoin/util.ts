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

export const SOCKET_EVENTS = {
  locationRequest: "LOCATION_REQUEST",
  locationSend: "LOCATION_SENT",
  error: "ERROR",
  disconnect: "disconnect",
  newJoin: "NEW_JOIN"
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