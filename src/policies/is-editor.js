'use strict';

module.exports = async (ctx) => {
  const user = ctx.state.user;
  if (!user) return ctx.unauthorized();
  if (user.role.type !== 'editor') return ctx.forbidden('Only editors can perform this action.');
  return true;
};
