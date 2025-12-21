module.exports = {
  async role(ctx) {
    const token = ctx.cookies.get("jwt");
    if (!token) return ctx.unauthorized("No token");

    try {
      const payload = await strapi
        .plugin("users-permissions")
        .service("jwt")
        .verify(token);
      console.log(payload);
      const user = await strapi
        .query("plugin::users-permissions.user")
        .findOne({
          where: { id: payload.id },
          populate: ["role"],
        });

      ctx.body = { role: user.role?.name || "authenticated" };
    } catch (err) {
      ctx.unauthorized("Invalid token");
    }
  },
  async logout(ctx) {
    ctx.cookies.set("jwt", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });

    ctx.body = { message: "Logged out" };
  },
};
