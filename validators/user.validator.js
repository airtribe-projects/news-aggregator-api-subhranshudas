const { z } = require('zod');

const signupSchema = z.object({
    name: z.string(),
    email: z.string().email(),
    password: z.string(),
    preferences: z.array(z.string()).optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

const preferencesSchema = z.object({
    preferences: z.array(z.string()),
});

module.exports = { signupSchema, loginSchema, preferencesSchema };
