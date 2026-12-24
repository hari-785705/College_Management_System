const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const escapeRegex = require('../utils/escapeRegex');

/**
 * Generates list / get / create / update / remove handlers for a Mongoose model.
 */
module.exports = function buildCrud(Model, opts = {}) {
  const {
    populate = '',
    searchFields = [],
    sort = '-createdAt',
    label = 'Record',
    publicFilter = null, // extra filter applied for non-authenticated visitors
    beforeRemove = null, // async (doc) => void, may throw AppError
  } = opts;

  const withPopulate = (q) => (populate ? q.populate(populate) : q);

  const list = asyncHandler(async (req, res) => {
    const { search, limit, ...rest } = req.query;
    const filter = {};

    if (search && searchFields.length) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = searchFields.map((f) => ({ [f]: rx }));
    }
    // simple equality filters, only on real schema paths (e.g. ?department=<id>&year=2)
    Object.entries(rest).forEach(([key, value]) => {
      if (typeof value === 'string' && value && Model.schema.path(key)) filter[key] = value;
    });
    if (publicFilter && !req.admin) Object.assign(filter, publicFilter);

    let query = Model.find(filter).sort(sort);
    const max = parseInt(limit, 10);
    if (max > 0) query = query.limit(Math.min(max, 500));
    const docs = await withPopulate(query);
    res.json({ success: true, count: docs.length, data: docs });
  });

  const get = asyncHandler(async (req, res) => {
    const filter = { _id: req.params.id };
    if (publicFilter && !req.admin) Object.assign(filter, publicFilter);
    const doc = await withPopulate(Model.findOne(filter));
    if (!doc) throw new AppError(`${label} not found`, 404);
    res.json({ success: true, data: doc });
  });

  const create = asyncHandler(async (req, res) => {
    delete req.body._id;
    const doc = await Model.create(req.body);
    const data = await withPopulate(Model.findById(doc._id));
    res.status(201).json({ success: true, message: `${label} created successfully`, data });
  });

  const update = asyncHandler(async (req, res) => {
    delete req.body._id;
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new AppError(`${label} not found`, 404);
    doc.set(req.body);
    await doc.save();
    const data = await withPopulate(Model.findById(doc._id));
    res.json({ success: true, message: `${label} updated successfully`, data });
  });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new AppError(`${label} not found`, 404);
    if (beforeRemove) await beforeRemove(doc);
    await doc.deleteOne();
    res.json({ success: true, message: `${label} deleted successfully` });
  });

  return { list, get, create, update, remove };
};
