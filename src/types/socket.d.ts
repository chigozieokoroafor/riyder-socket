import "socket.io";
import { JWTPayload } from ".";

declare module "socket.io" {
  interface Socket {
    user?: JWTPayload;
  }
}