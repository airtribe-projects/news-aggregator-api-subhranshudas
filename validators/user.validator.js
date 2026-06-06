const { z } = require('zod');

const signupSchema = z.object({
    name: z.string(),
    email: z.string().email(),
    password: z.string().min(6),
    preferences: z.array(z.string()).optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

const preferencesSchema = z.object({
    preferences: z.array(z.string()),
});

const articleSchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    url: z.string().url(),
    image: z.string().nullable(),
    publishedAt: z.string(),
    source: z.object({
        name: z.string().nullable(),
        url: z.string().url().nullable(),
    }),
});

const markArticleSchema = z.object({
    article: articleSchema,
});

module.exports = { signupSchema, loginSchema, preferencesSchema, articleSchema, markArticleSchema };
