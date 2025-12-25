"use strict";

module.exports = {
  type: "content-api",
  routes: [
    {
      method: "POST",
      path: "/articles",
      handler: "article.create",
      config: {
        policies: ["global::is-authenticated"],
      },
    },
    {
      method: "PUT",
      path: "/articles/:id",
      handler: "article.update",
      config: {
        policies: ["global::is-author-or-editor"],
      },
    },
    {
      method: "PATCH",
      path: "/articles/:id/publish",
      handler: "article.publish",
      config: {
        policies: ["global::is-editor"],
      },
    },
    {
      method: "GET",
      path: "/articles/all",
      handler: "article.findAll",
      config: {
        policies: ["global::is-authenticated"],
      },
    },
    {
      method: "DELETE",
      path: "/articles/:id",
      handler: "article.delete",
      config: {
        policies: ["global::is-author-or-editor"],
      },
    },

    {
      method: "GET",
      path: "/articles",
      handler: "article.find",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/articles/search",
      handler: "article.search",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/articles/featured",
      handler: "article.findFeatured",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/articles/:slug",
      handler: "article.findBySlug",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/articles/id/:id",
      handler: "article.findById",
      config: { auth: false },
    },
  ],
};
