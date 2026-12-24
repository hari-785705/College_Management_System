const Announcement = require('../models/Announcement');
const buildCrud = require('./crudFactory');

module.exports = buildCrud(Announcement, {
  label: 'Announcement',
  searchFields: ['title', 'message'],
  publicFilter: { isActive: true },
});
