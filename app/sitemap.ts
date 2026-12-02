import type { MetadataRoute } from "next";
import { shopifyFetch } from "@/lib/shopify";

const BASE_URL = "https://kaiaabaya.com";

export const revalidate = 3600; // تحديث تلقائي كل ساعة

type SitemapNode = {
  handle: string;
  updatedAt?: string;
  publishedAt?: string;
};

type BlogWithArticles = {
  handle: string;
  articles: {
    edges: {
      node: {
        handle: string;
        publishedAt: string;
      };
    }[];
  };
};

type ShopifySitemapResponse = {
  products: {
    edges: { node: SitemapNode }[];
  };
  collections: {
    edges: { node: SitemapNode }[];
  };
  blogs: {
    edges: { node: BlogWithArticles }[];
  };
};

async function getAllSitemapData(): Promise<{
  products: SitemapNode[];
  collections: SitemapNode[];
  blogs: BlogWithArticles[];
}> {
  const query = /* GraphQL */ `
    query GetFullSitemapData {
      products(first: 250) {
        edges {
          node {
            handle
            updatedAt
          }
        }
      }
      collections(first: 100) {
        edges {
          node {
            handle
            updatedAt
          }
        }
      }
      blogs(first: 50) {
        edges {
          node {
            handle
            articles(first: 250) {
              edges {
                node {
                  handle
                  publishedAt
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const data = await shopifyFetch<ShopifySitemapResponse>({
      query,
      tags: ["products", "collections", "blogs", "articles"],
    });

    return {
      products: data.products?.edges?.map((e) => e.node) || [],
      collections: data.collections?.edges?.map((e) => e.node) || [],
      blogs: data.blogs?.edges?.map((e) => e.node) || [],
    };
  } catch {
    return {
      products: [],
      collections: [],
      blogs: [],
    };
  }
}

function safeDate(dateStr?: string, fallback: Date = new Date()): Date {
  if (!dateStr) return fallback;
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, collections, blogs } = await getAllSitemapData();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/products`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/collections/all`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/pages/about-us`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/pages/size-guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/pages/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const collectionRoutes: MetadataRoute.Sitemap = collections
    .filter((collection) => collection.handle && collection.handle !== "frontpage")
    .map((collection) => ({
      url: `${BASE_URL}/collections/${collection.handle}`,
      lastModified: safeDate(collection.updatedAt, now),
      changeFrequency: "weekly",
      priority: 0.85,
    }));

  const productRoutes: MetadataRoute.Sitemap = products
    .filter((product) => Boolean(product.handle))
    .map((product) => ({
      url: `${BASE_URL}/products/${product.handle}`,
      lastModified: safeDate(product.updatedAt, now),
      changeFrequency: "daily",
      priority: 0.9,
    }));

  const blogRoutes: MetadataRoute.Sitemap = [];

  for (const blog of blogs) {
    if (!blog.handle) continue;

    blogRoutes.push({
      url: `${BASE_URL}/blogs/${blog.handle}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    });

    const articles = blog.articles?.edges || [];
    for (const edge of articles) {
      const article = edge.node;
      if (!article?.handle) continue;

      blogRoutes.push({
        url: `${BASE_URL}/blogs/${blog.handle}/${article.handle}`,
        lastModified: safeDate(article.publishedAt, now),
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return [
    ...staticRoutes,
    ...collectionRoutes,
    ...productRoutes,
    ...blogRoutes,
  ];
}