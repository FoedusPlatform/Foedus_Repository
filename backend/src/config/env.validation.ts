import Joi from 'joi';

export const envValidationSchema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
    PORT: Joi.number().default(3000),
    DB_HOST: Joi.string().required(),
    DB_PORT: Joi.number().default(5432),
    DB_USERNAME: Joi.string().required(),
    DB_PASSWORD: Joi.string().required(),
    DB_NAME: Joi.string().required(),
    DB_SYNCHRONIZE: Joi.boolean().default(false),
    JWT_ACCESS_SECRET: Joi.string().min(32).required(),
    COOKIE_SECURE: Joi.boolean().default(false),
    FRONTEND_ORIGIN: Joi.string().uri({scheme: ['http', 'https']}).required()
})