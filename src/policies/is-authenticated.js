'use strict';

module.exports = async (ctx) => {
  const user = ctx.state.user;

  if (!user) {
    return ctx.unauthorized('Authentication required.');
  }

  if (!user.role || !user.role.type) {
    return ctx.forbidden('Invalid user role.');
  }

  return true;
};
