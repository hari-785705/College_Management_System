const Department = require('../models/Department');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const AppError = require('../utils/AppError');
const buildCrud = require('./crudFactory');

module.exports = buildCrud(Department, {
  label: 'Department',
  sort: 'name',
  searchFields: ['name', 'code'],
  beforeRemove: async (doc) => {
    const [s, c, f] = await Promise.all([
      Student.countDocuments({ department: doc._id }),
      Course.countDocuments({ department: doc._id }),
      Faculty.countDocuments({ department: doc._id }),
    ]);
    if (s || c || f) {
      throw new AppError(`Cannot delete: department still has ${s} student(s), ${c} course(s) and ${f} faculty member(s).`, 400);
    }
  },
});
