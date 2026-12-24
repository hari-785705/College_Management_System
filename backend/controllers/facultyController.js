const Faculty = require('../models/Faculty');
const buildCrud = require('./crudFactory');

module.exports = buildCrud(Faculty, {
  label: 'Faculty member',
  populate: 'department',
  searchFields: ['name', 'email', 'designation'],
  sort: 'name',
});
