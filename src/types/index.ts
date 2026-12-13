export interface JWTPayload {
    userProfileUid: string;
    // userType: "driver" | "user" | "admin" | "admin-core"
    ext: Record<any, any> & {
        userType: "driver" | "user" | "organization" | "ark-admin" | "ark-riyder" | "admin" | "admin-core";
        organizationUid?: string;
    }
}