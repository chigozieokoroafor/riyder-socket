import { Socket } from "socket.io";
import { ObjectSchema } from "yup";
import * as jwt from "jsonwebtoken";
import { SECRETS } from "../../helpers/util/secrets";
import { JWTPayload } from "../../types";
import { prisma } from "../db/client";

export async function validateDTO<T>(DTOSchema: ObjectSchema<any, any>, params: any): Promise<T> {

    return await DTOSchema.validate(params, { stripUnknown: true }) as typeof DTOSchema.__outputType
}

export async function checkProfileExists(uid: string) {
    const user = await prisma.userProfile.findUnique({
        where: {
            uid: uid
        },
    })

    if (!user || !user.userUid) {
        throw new Error("Unauthorized")
    }

    return user
}


export async function socketAuthMiddleware(
    socket: Socket,
    next: (err?: Error) => void,
) {
    try {

        const token = socket.handshake.headers.authorization

        

        if (!token || !token.startsWith("Bearer ")) {
            return next(new Error("Authorization token missing or invalid."));
        }
        const splittoken = token.split(" ")[1];
        if (!splittoken) {
            return next(new Error("Authorization token missing."));
        }
        try {
            const decoded = jwt.verify(splittoken, SECRETS.JWT_SECRET) as JWTPayload;

            await checkProfileExists(decoded.userProfileUid);

            (socket as any).user = decoded

            next();
        } catch (err) {
            
            next(new Error("Invalid or expired token."));
        }
    } catch (error) {
        console.error('[socket auth]', error);
        next(new Error('Authentication Error'));
    }
}