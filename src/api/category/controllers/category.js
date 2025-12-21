"use strict";

const { parseSort } = require("../../../utils/parseSort");
const { createCoreController } = require("@strapi/strapi").factories;

module.exports = createCoreController(
  "api::category.category",
  ({ strapi }) => ({
    async find(ctx) {
      const user = ctx.state.user ? ctx.state.user.id : null;

      await strapi.service("api::audit-log.audit-log").log({
        strapi,
        action: "category.find.request",
        entity: "category",
        user,
        status: "received",
        details: JSON.stringify(ctx.query),
      });

      try {
        const { query } = ctx;
        const filters = query.filters;

        const baseFields = ["id", "slug", "name"];

        const entities = await strapi.entityService.findMany(
          "api::category.category",
          {
            filters,
            fields: baseFields,
            sort: parseSort(query.sort),
            populate: parsePopulate(query.populate),
          }
        );

        await strapi.service("api::audit-log.audit-log").log({
          strapi,
          action: "category.find.success",
          entity: "category",
          user,
          status: "success",
          details: JSON.stringify(entities),
        });

        return entities;
      } catch (error) {
        await strapi.service("api::audit-log.audit-log").log({
          strapi,
          action: "category.find.error",
          entity: "category",
          user,
          status: "error",
          details: error.message,
        });

        ctx.throw(400, "Invalid query parameters");
      }
    },

    async findBySlug(ctx) {
      const user = ctx.state.user ? ctx.state.user.id : null;

      await strapi.service("api::audit-log.audit-log").log({
        strapi,
        action: "category.findBySlug.request",
        entity: "category",
        user,
        status: "received",
        details: JSON.stringify(ctx.params),
      });

      try {
        const { slug } = ctx.params;

        const categories = await strapi.entityService.findMany(
          "api::category.category",
          {
            filters: { slug },
            fields: ["id", "slug", "name"],
            populate: {
              articles: {
                count: true,
                filters: { publishedAt: { $notNull: true } },
              },
            },
            limit: 1,
          }
        );

        if (!categories || categories.length !== 1) {
          throw new Error("Category not found");
        }

        const category = categories[0];

        await strapi.service("api::audit-log.audit-log").log({
          strapi,
          action: "category.findBySlug.success",
          entity: "category",
          entityId: category.id,
          user,
          status: "success",
          details: JSON.stringify(category),
        });

        return { data: category };
      } catch (error) {
        await strapi.service("api::audit-log.audit-log").log({
          strapi,
          action: "category.findBySlug.error",
          entity: "category",
          user,
          status: "error",
          details: error.message,
        });

        ctx.throw(404, "Category not found");
      }
    },
  })
);

function parsePopulate(populateString) {
  if (populateString === "articles") {
    return {
      articles: {
        count: true,
        filters: { publishedAt: { $notNull: true } },
      },
    };
  }

  return {};
}
