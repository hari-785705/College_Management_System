const Course = require('../models/Course');
const buildCrud = require('./crudFactory');

module.exports = buildCrud(Course, {
  label: 'Course',
  populate: 'department',
  searchFields: ['name', 'code'],
  sort: 'name',
});
