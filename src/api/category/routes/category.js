'use strict';

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/categories/:slug',
      handler: 'category.findBySlug',
      config: {
        auth: false,
      },
    },
    {
      method: 'GET',
      path: '/categories',
      handler: 'category.find',
      config: {
        auth: false,
      },
    },
    {
      method: 'POST',
      path: '/categories',
      handler: 'category.create',
      config: {
        policies: ['global::is-editor'],
      },
    },
    {
      method: 'PUT',
      path: '/categories/:id',
      handler: 'category.update',
      config: {
        policies: ['global::is-editor'],
      },
    },
    {
      method: 'DELETE',
      path: '/categories/:id',
      handler: 'category.delete',
      config: {
        policies: ['global::is-editor'],
      },
    },
  ],
};
