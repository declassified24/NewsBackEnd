const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::article.article', ({ strapi }) => ({
  async incrementViews(id) {
    const article = await strapi.db.query('api::article.article').findOne({ where: { id } });
    if (!article) throw new Error('Article not found');

    return strapi.db.query('api::article.article').update({
      where: { id },
      data: { views: article.views + 1 },
    });
  },
}));
