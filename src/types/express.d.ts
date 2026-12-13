import { JWTPayload } from ".";
import { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload; // or replace 'any' with your specific user type
    
    }
  }
}
