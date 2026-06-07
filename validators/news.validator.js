const { z } = require('zod');

const articleSchema = z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    url: z.string().url(),
    image: z.string().nullable(),
    publishedAt: z.string().datetime(),
    source: z.object({
        name: z.string().nullable(),
        url: z.string().url().nullable(),
    }),
});

const markArticleSchema = z.object({
    article: articleSchema,
});

const articleParamsSchema = z.object({
    id: z.string().min(1),
});

const searchParamsSchema = z.object({
    keyword: z.string().min(1),
});

module.exports = { articleSchema, markArticleSchema, articleParamsSchema, searchParamsSchema };
