'use strict';

module.exports = ({ strapi }) => ({
  async log({ action, entity, entityId = null, user = null, details = {} }) {
    try {
      await strapi.entityService.create('api::audit-log.audit-log', {
        data: {
          action,
          entity,
          entityId,
          user: user ? user.id : null,
          timestamp: new Date().toISOString(),
          details,
        },
      });
    } catch (error) {
      console.error('Failed to write audit log:', error);
    }
  },
});
