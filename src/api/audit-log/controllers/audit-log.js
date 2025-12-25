'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::audit-log.audit-log', ({ strapi }) => ({
  async find(ctx) {
    try {
      const { query } = ctx;
      const logs = await strapi.entityService.findMany('api::audit-log.audit-log', {
        ...query,
        sort: query.sort || { timestamp: 'desc' },
      });
      return { data: logs };
    } catch (error) {
      ctx.throw(400, `Error fetching audit logs: ${error}`);
    }
  },
}));
