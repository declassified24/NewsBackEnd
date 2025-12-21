module.exports = {
  routes: [
    {
      method: "GET",
      path: "/auth/role",
      handler: "custom-auth.role",
      config: {
        policies: ["global::is-authenticated"],
      },
    },
    {
      method: "POST",
      path: "/auth/logout",
      handler: "custom-auth.logout",
      config: { auth: false },
    },
  ],
};
