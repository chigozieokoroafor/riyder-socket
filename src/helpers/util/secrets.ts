export const SECRETS = {
    JWT_SECRET: process.env.JWT_SECRET!,
    FRONTEND_URL: process.env.FRONTEND_URL,
    BACKEND_URL: process.env.BACKEND_URL,
    REDIS_USERNAME: process.env.REDIS_USERNAME,
    REDIS_PASSWORD: process.env.REDIS_PASSWORD,
    REDIS_HOST: process.env.REDIS_HOST,
    REDIS_PORT: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : undefined,
    REDIS_TLS: process.env.REDIS_CERT ? { ca: process.env.REDIS_CERT } : undefined,
    SUBBIT_URL: process.env.SUBBIT_URL,
    SUBBIT_PLAN_ID: process.env.SUBBIT_PLAN_ID,
    SUBBIT_BUSINESS_ID: process.env.SUBBIT_BUSINESS_ID,
    SUBBIT_SECRET_KEY: process.env.SUBBIT_SECRET_KEY,
    PAYSTACK_URL: process.env.PAYSTACK_URL ?? "https://api.paystack.co",
    PAYSTACK_PLAN_ID: process.env.PAYSTACK_PLAN_ID,
    PAYSTACK_CALLBACK: process.env.PAYSTACK_CALLBACK,
    PAYSTACK_SECRET_KEY: process.env.PAYSTACK_SECRET_KEY,
    PAYSTACK_REDIRECT_URL: process.env.PAYSTACK_REDIRECT_URL,
    PORT: process.env.PORT
    // Add other secrets here as needed
};