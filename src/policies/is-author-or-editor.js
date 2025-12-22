'use strict';
/*global strapi*/

module.exports = async (ctx) => {
  const { id } = ctx.params;
  const user = ctx.state.user;

  if (!user) return ctx.unauthorized('You must be logged in.');

  const article = await strapi.entityService.findOne('api::article.article', id, {
    populate: ['author'],
  });

  if (!article) return ctx.notFound('Article not found.');

  if (article.author.id === user.id || user.role.type === 'editor') {
    return true;
  }

  return ctx.forbidden('You do not have permission to perform this action.');
};
