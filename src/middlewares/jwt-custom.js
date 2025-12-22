// src/middlewares/jwt-custom.js
"use strict";

module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    await next();

    if (
      ctx.request.url === "/api/auth/local" ||
      ctx.request.url === "/api/auth/local/register"
    ) {
      if (ctx.response.body && ctx.response.body.jwt) {
        const jwtService = strapi.plugin("users-permissions").service("jwt");

        const token = ctx.response.body.jwt;
        const base64Payload = token.split(".")[1];
        const decodedPayload = JSON.parse(
          Buffer.from(base64Payload, "base64").toString("utf-8")
        );

        const { exp, iat, jti, ...cleanPayload } = decodedPayload;

        const newToken = jwtService.issue(cleanPayload);

        ctx.cookies.set("jwt", newToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        delete ctx.response.body.jwt;
      }
    }
  };
};
