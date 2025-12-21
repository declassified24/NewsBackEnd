'use strict';
/*global strapi*/

const { simpleSlugify } = require('../../../../utils/slugify');

module.exports = {
  beforeCreate: async (event) => {
    const { data } = event.params;
    const user = event?.state?.user?.id || null;

    await strapi.service('api::audit-log.audit-log').log({
      strapi: event.strapi,
      action: 'category.beforeCreate',
      entity: 'category',
      user,
      status: 'received',
      details: JSON.stringify(data),
    });

    if (data.name && (!data.slug || data.slug === '')) {
      data.slug = simpleSlugify(data.name);
    }

    await strapi.service('api::audit-log.audit-log').log({
      strapi: event.strapi,
      action: 'category.beforeCreate.success',
      entity: 'category',
      user,
      status: 'success',
      details: JSON.stringify(data),
    });
  },

  beforeUpdate: async (event) => {
    const { data } = event.params;

    const user = event?.state?.user?.id || null;

    await strapi.service('api::audit-log.audit-log').log({
      strapi: event.strapi,
      action: 'category.beforeUpdate',
      entity: 'category',
      entityId: event.params.where?.id || null,
      user,
      status: 'received',
      details: JSON.stringify(data),
    });

    if (data.name && (!data.slug || data.slug === '')) {
      data.slug = simpleSlugify(data.name);
    }

    await strapi.service('api::audit-log.audit-log').log({
      strapi: event.strapi,
      action: 'category.beforeUpdate.success',
      entity: 'category',
      entityId: event.params.where?.id || null,
      user,
      status: 'success',
      details: JSON.stringify(data),
    });
  },
};
