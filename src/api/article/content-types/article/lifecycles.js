'use strict';
/* global strapi */

const { slugify, simpleSlugify } = require('../../../../utils/slugify');
const { calculateReadingTime } = require('../../../../utils/calculateReadingTime');

async function logLifecycle(action, entity, data, user = null) {
  try {
    await strapi.service('api::audit-log.audit-log').log({
      action,
      entity,
      user,
      details: { data },
    });
  } catch (e) {
    strapi.log.error('Failed to log lifecycle:', e);
  }
}

module.exports = {
  async beforeCreate(event) {
    const { data } = event.params;
    const modelUid = event.model.uid;

    strapi.log.debug(`article.beforeCreate: data received: ${JSON.stringify(data)}`);

    try {
      data.slug = await slugify(strapi, data.title, modelUid);
    } catch (error) {
      strapi.log.error(`article.beforeCreate: slug generation failed: ${error.message}`);
      data.slug = simpleSlugify(data.title);
    }

    data.readingTime = calculateReadingTime(data.content);

    await logLifecycle('beforeCreate', modelUid, data, event.params.user || null);
  },

  async beforeUpdate(event) {
    const { data, where } = event.params;
    const modelUid = event.model.uid;

    strapi.log.debug(`article.beforeUpdate: data received: ${JSON.stringify(data)}`);

    if (data.title) {
      try {
        data.slug = await slugify(strapi, data.title, modelUid, where.id);
      } catch (error) {
        strapi.log.error(`article.beforeUpdate: slug update failed: ${error.message}`);
        data.slug = simpleSlugify(data.title);
      }
    }

    if (data.content) {
      data.readingTime = calculateReadingTime(data.content);
    }

    await logLifecycle(
      'beforeUpdate',
      modelUid,
      { id: where.id, ...data },
      event.params.user || null,
    );
  },
};
