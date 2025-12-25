"use strict";

const { createCoreController } = require("@strapi/strapi").factories;
const { parseSort } = require("../../../utils/parseSort");

module.exports = createCoreController("api::article.article", ({ strapi }) => {
  async function logAction(
    action,
    entity,
    entityId = null,
    user = null,
    details = {}
  ) {
    try {
      await strapi.service("api::audit-log.audit-log").log({
        action,
        entity,
        entityId,
        user,
        details,
      });
    } catch (e) {
      strapi.log.error("Failed to log action:", e);
    }
  }

  return {
    async find(ctx) {
      const action = "find";
      const entity = "article";
      const user = ctx.state.user || null;

      try {
        const { query } = ctx;

        const filters = query.filters;
        const populate = query.populate || "";
        if (populate && typeof populate !== "string")
          ctx.throw(400, "Populate must be a string");

        const pagination = getPagination(query.pagination);

        const baseFields = [
          "id",
          "title",
          "slug",
          "excerpt",
          "publishedAt",
          "readingTime",
          "views",
          "isFeatured",
        ];

        const entities = await strapi.entityService.findMany(
          "api::article.article",
          {
            filters,
            fields: baseFields,
            populate: populateData(parsePopulate(populate)),
            start: pagination.start,
            sort: parseSort(query.sort),
            limit: pagination.pageSize,
            publicationState: "live",
          }
        );

        const total = await strapi.entityService.count("api::article.article", {
          filters,
          publicationState: "live",
        });

        const result = {
          data: entities,
          meta: getPaginationMeta(pagination, total),
        };

        await logAction(action, entity, null, user, { query, result });

        return result;
      } catch (error) {
        await logAction(action, entity, null, user, { error: error.message });
        strapi.log.error(`article.find error: ${error.message}`);
        ctx.throw(400, "Invalid query parameters");
      }
    },

    async findAll(ctx) {
      const action = "findAll";
      const entity = "article";
      const user = ctx.state.user || null;

      try {
        const { query } = ctx;

        const queryFilters = query.filters;
        let filters;
        if (user.role.type === "editor") {
          filters = queryFilters;
        } else {
          delete queryFilters.author;
          filters = { ...queryFilters, author: { id: user.id } };
        }

        const populate = query.populate || "";
        if (populate && typeof populate !== "string")
          ctx.throw(400, "Populate must be a string");

        const pagination = getPagination(query.pagination);

        const baseFields = [
          "id",
          "title",
          "slug",
          "excerpt",
          "publishedAt",
          "readingTime",
          "views",
          "isFeatured",
        ];

        const entities = await strapi.entityService.findMany(
          "api::article.article",
          {
            filters,
            fields: baseFields,
            populate: populateData(parsePopulate(populate)),
            start: pagination.start,
            sort: parseSort(query.sort),
            limit: pagination.pageSize,
          }
        );

        const total = await strapi.entityService.count("api::article.article", {
          filters,
        });

        const result = {
          data: entities,
          meta: getPaginationMeta(pagination, total),
        };

        await logAction(action, entity, null, user, { query, result });

        return result;
      } catch (error) {
        await logAction(action, entity, null, user, { error: error.message });
        strapi.log.error(`article.find error: ${error.message}`);
        ctx.throw(400, "Invalid query parameters");
      }
    },

    async findFeatured(ctx) {
      const action = "findFeatured";
      const entity = "article";
      const user = ctx.state.user || null;

      try {
        const { query } = ctx;

        const filtersQuery = query.filters;
        const populate = query.populate || "";
        if (populate && typeof populate !== "string")
          ctx.throw(400, "Populate must be a string");

        const pagination = getPagination(query.pagination);

        const filters = {
          ...filtersQuery,
          $and: [...(filtersQuery.$and || []), { isFeatured: true }],
        };

        const baseFields = [
          "id",
          "title",
          "slug",
          "excerpt",
          "publishedAt",
          "readingTime",
          "views",
        ];

        const entities = await strapi.entityService.findMany(
          "api::article.article",
          {
            filters,
            fields: baseFields,
            populate: populateData(parsePopulate(populate)),
            sort: parseSort(query.sort),
            start: pagination.start,
            limit: pagination.pageSize,
            publicationState: "live",
          }
        );

        const total = await strapi.entityService.count("api::article.article", {
          filters,
        });

        const result = {
          data: entities,
          meta: getPaginationMeta(pagination, total),
        };

        await logAction(action, entity, null, user, { query, result });

        return result;
      } catch (error) {
        await logAction(action, entity, null, user, { error: error.message });
        strapi.log.error(`article.findFeatured error: ${error.message}`);
        ctx.throw(400, "Invalid query parameters");
      }
    },

    async findBySlug(ctx) {
      const action = "findBySlug";
      const entity = "article";
      const user = ctx.state.user || null;

      try {
        const { slug } = ctx.params;
        if (!slug || typeof slug !== "string")
          ctx.throw(400, "Slug is required");

        const articles = await strapi.entityService.findMany(
          "api::article.article",
          {
            filters: { slug },
            fields: [
              "id",
              "title",
              "slug",
              "content",
              "excerpt",
              "publishedAt",
              "readingTime",
              "views",
              "source",
              "isFeatured",
            ],
            populate: defaultPopulate,
            limit: 1,
          }
        );

        if (!articles || articles.length !== 1)
          ctx.throw(404, "Article not found");

        await strapi
          .service("api::article.article")
          .incrementViews(articles[0].id);
        articles[0].views++;

        await logAction(action, entity, articles[0].id, user, {
          params: ctx.params,
          result: articles[0],
        });

        return { data: articles[0] };
      } catch (error) {
        await logAction(action, entity, null, user, { error: error.message });
        strapi.log.error(`article.findBySlug error: ${error.message}`);
        ctx.throw(400, "Error fetching article");
      }
    },

    async findById(ctx) {
      const action = "findById";
      const entity = "article";
      const user = ctx.state.user || null;

      try {
        const { id } = ctx.params;
        if (!id) ctx.throw(400, "Id is required");
        console.log(id);
        const articles = await strapi.entityService.findMany(
          "api::article.article",
          {
            filters: { id },
            fields: [
              "id",
              "title",
              "slug",
              "content",
              "excerpt",
              "publishedAt",
              "readingTime",
              "views",
              "source",
              "isFeatured",
            ],
            populate: defaultPopulate,
            limit: 1,
          }
        );

        if (!articles || articles.length !== 1)
          ctx.throw(404, "Article not found");

        await logAction(action, entity, articles[0].id, user, {
          params: ctx.params,
          result: articles[0],
        });

        return { data: articles[0] };
      } catch (error) {
        await logAction(action, entity, null, user, { error: error.message });
        strapi.log.error(`article.findById error: ${error.message}`);
        ctx.throw(400, "Error fetching article");
      }
    },

    async search(ctx) {
      const action = "search";
      const entity = "article";
      const user = ctx.state.user || null;

      try {
        const { query } = ctx;
        const searchTerm = query.search || query.q || "";
        if (query.search && typeof query.search !== "string")
          ctx.throw(400, "Search term must be a string");
        if (query.q && typeof query.q !== "string")
          ctx.throw(400, "Search term must be a string");
        const filters = query.filters ? query.filters : {};
        const populate = query.populate || "";
        if (populate && typeof populate !== "string")
          ctx.throw(400, "Populate must be a string");

        const pagination = getPagination(query.pagination);

        if (searchTerm) {
          filters.$or = [
            { title: { $containsi: searchTerm } },
            { excerpt: { $containsi: searchTerm } },
            { content: { $containsi: searchTerm } },
          ];
        }

        const searchFields = [
          "id",
          "title",
          "slug",
          "excerpt",
          "publishedAt",
          "readingTime",
          "views",
        ];

        const entities = await strapi.entityService.findMany(
          "api::article.article",
          {
            filters,
            fields: searchFields,
            populate: populateData(parsePopulate(populate)),
            sort: parseSort(query.sort),
            start: pagination.start,
            limit: pagination.pageSize,
            publicationState: "live",
          }
        );

        const total = await strapi.entityService.count("api::article.article", {
          filters,
        });

        const result = {
          data: entities,
          meta: {
            pagination: getPaginationMeta(pagination, total),
            search: { term: searchTerm, resultsCount: entities.length },
          },
        };

        await logAction(action, entity, null, user, { query, result });

        return result;
      } catch (error) {
        await logAction(action, entity, null, user, { error: error.message });
        strapi.log.error(`article.search error: ${error.message}`);
        ctx.throw(400, "Invalid search parameters");
      }
    },

    async create(ctx) {
      const action = "create";
      const entity = "article";
      const user = ctx.state.user;

      try {
        const { data } = ctx.request.body;
        if (!data) ctx.throw(400, "Data is required");
        if (!data.title) ctx.throw(400, "Title is required");
        if (!data.content) ctx.throw(400, "Content is required");
        if (!data.excerpt) ctx.throw(400, "Excerpt is required");
        if (!data.category) ctx.throw(400, "Category is required");

        const category = await strapi.entityService.findOne(
          "api::category.category",
          data.category
        );
        if (!category) ctx.throw(400, "Category does not exist");

        delete data.slug;
        delete data.author;
        delete data.views;
        delete data.readingTime;

        data.author = user;

        if (data.isFeatured) data.isFeatured = false;

        const entityCreated = await strapi.entityService.create(
          "api::article.article",
          {
            data,
            populate: defaultPopulate,
          }
        );

        await logAction(action, entity, entityCreated.id, user, {
          input: data,
          result: entityCreated,
        });

        return { data: entityCreated };
      } catch (error) {
        await logAction(action, entity, null, user, {
          error: error.message,
          input: ctx.request.body,
        });
        strapi.log.error(`article.create error: ${error.message}`);
        ctx.throw(400, "Error creating article");
      }
    },

    async update(ctx) {
      const action = "update";
      const entity = "article";
      const user = ctx.state.user;
      try {
        const { id } = ctx.params;
        const { data } = ctx.request.body;
        if (!data || typeof data !== "object")
          ctx.throw(400, "Data is required");
        if (!id || isNaN(Number(id))) ctx.throw(400, "Invalid ID");
        console.log(data);
        const existing = await strapi.entityService.findOne(
          "api::article.article",
          id
        );
        if (!existing) ctx.throw(404, "Article not found");

        delete data.views;
        delete data.readingTime;
        delete data.author;

        if (
          data.isFeatured &&
          data.isFeatured !== existing.isFeatured &&
          user.role.type !== "editor"
        )
          ctx.throw(400, "Only editor can set article as featured");

        const entityUpdated = await strapi.entityService.update(
          "api::article.article",
          id,
          {
            data: { ...data },
            populate: defaultPopulate,
          }
        );

        await logAction(action, entity, id, user, {
          input: data,
          result: entityUpdated,
        });

        return { data: entityUpdated };
      } catch (error) {
        await logAction(action, entity, ctx.params?.id || null, user, {
          error: error.message,
        });
        strapi.log.error(`article.update error: ${error.message}`);
        ctx.throw(400, "Error updating article");
      }
    },

    async delete(ctx) {
      const action = "delete";
      const entity = "article";
      const user = ctx.state.user;

      try {
        const { id } = ctx.params;
        if (!id || isNaN(Number(id))) ctx.throw(400, "Invalid ID");

        const entityDeleted = await strapi.entityService.delete(
          "api::article.article",
          id,
          {
            populate: defaultPopulate,
          }
        );

        await logAction(action, entity, id, user, { result: entityDeleted });

        return { data: entityDeleted };
      } catch (error) {
        await logAction(action, entity, ctx.params?.id || null, user, {
          error: error.message,
        });
        strapi.log.error(`article.delete error: ${error.message}`);
        ctx.throw(400, "Error deleting article");
      }
    },

    async publish(ctx) {
      const action = "publish";
      const entity = "article";
      const user = ctx.state.user;

      try {
        const { id } = ctx.params;
        if (!id || isNaN(Number(id))) ctx.throw(400, "Invalid ID");

        const entityPublished = await strapi.entityService.update(
          "api::article.article",
          id,
          {
            data: { publishedAt: new Date().toISOString(), isFeatured: true },
            populate: defaultPopulate,
          }
        );

        await logAction(action, entity, id, user, { result: entityPublished });

        return { data: entityPublished };
      } catch (error) {
        await logAction(action, entity, ctx.params?.id || null, user, {
          error: error.message,
        });
        strapi.log.error(`article.publish error: ${error.message}`);
        ctx.throw(400, "Error publishing article");
      }
    },
  };
});

function getPaginationMeta(pagination, total) {
  return {
    pagination: {
      page: pagination.page,
      pageSize: pagination.pageSize,
      pageCount: Math.ceil(total / pagination.pageSize),
      total,
    },
  };
}

function getPagination(pagination) {
  const page = parseInt(pagination?.page) || 1;
  const pageSize = Math.min(parseInt(pagination?.pageSize) || 10, 100);
  return { page, pageSize, start: (page - 1) * pageSize };
}

const defaultPopulate = {
  coverImage: { fields: ["url", "alternativeText"] },
  category: { fields: ["id", "name", "slug"] },
  author: { fields: ["username", "email"] },
  tags: { fields: ["name"] },
};

function parsePopulate(populateString) {
  if (!populateString) return {};
  const populate = {};
  const fields = populateString.split(",");
  fields.forEach((f) => {
    let field = f.trim();
    if (!field) return;
    if (field.includes(".")) {
      const [relation, nested] = field.split(".");
      if (!populate[relation]) populate[relation] = { populate: {} };
      populate[relation].populate[nested] = {};
    } else {
      populate[field] = {};
    }
  });
  return populate;
}

function populateData(customPopulate) {
  const result = {};
  Object.keys(customPopulate).forEach((key) => {
    if (defaultPopulate[key]) {
      result[key] = { ...defaultPopulate[key], ...customPopulate[key] };
    }
  });
  return result;
}
