import { Redis } from "ioredis"
import { SECRETS } from "../util/secrets";

export const redisConnection = new Redis({
    username: SECRETS.REDIS_USERNAME!,
    password: SECRETS.REDIS_PASSWORD!,
    host: SECRETS.REDIS_HOST!,
    port: SECRETS.REDIS_PORT!,
    tls: SECRETS.REDIS_TLS,
    maxRetriesPerRequest: null,
});

// redis.on("error", ()=>{})

export const SCOPE_KEY = {
    userTrip: (uid: string) => {
        return `trips:active:${uid}`
    },
    organizationLocations: (uid: string) => {
        return `organization:locations:${uid}`
    },
    tripPricing: (uid: string) => {
        return `trips:pricing:${uid}`
    },
    tripJoins: () => {
        return `trips:joins`
    },
    socketKey: (profileId: string) => {
        return `socket:${profileId}`
    },
    riyderWallet: () => {
        return `riyder:wallet:admin`
    }
}


export async function setKey(key: string, value: string, expiry: number = 360) {
    await redisConnection.set(key, value, "EX", expiry)
}

export async function getRedisKeyValue(key: string) {
    return await redisConnection.get(key)
}

export async function deleteKey(key: string) {
    return await redisConnection.del(key)
}

export async function getHashKeyValue(hashkey: string, parameter: string) {
    return await redisConnection.hget(hashkey, parameter)
}
export async function setHashKey(hashKey: string, value: Record<any, any>) {
    await redisConnection.hset(hashKey, value);
}