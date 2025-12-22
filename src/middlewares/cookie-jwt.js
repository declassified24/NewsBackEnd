"use strict";

module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    const token = ctx.cookies.get("jwt");
    if (token && !ctx.request.headers.authorization) {
      ctx.request.headers.authorization = `Bearer ${token}`;
    }
    await next();
  };
};
