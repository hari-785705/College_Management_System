const Student = require('../models/Student');
const buildCrud = require('./crudFactory');

module.exports = buildCrud(Student, {
  label: 'Student',
  populate: 'department',
  searchFields: ['fullName', 'studentId', 'rollNumber', 'email', 'mobile'],
});
