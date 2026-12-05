// Builds list/get/create/update/remove controllers for any BaseModel
const { success, error } = require('./responseHandler');
const { uniqueSlug } = require('./slugGenerator');

module.exports = (model, { slugFrom = null, filterFields = [], beforeSave = null } = {}) => {
  const hasSlug = model.fields.includes('slug');

  return {
    list: async (req, res, next) => {
      try {
        const { search, page, limit } = req.query;
        let { status } = req.query;
        // public visitors only see active records
        if (!req.admin && model.hasStatus) status = 'active';
        const filters = {};
        filterFields.forEach((f) => {
          if (req.query[f] !== undefined) filters[f] = req.query[f];
        });
        const r = await model.findAll({ search, page, limit, status, filters });
        return success(res, r.rows, 'OK', 200, {
          total: r.total,
          page: r.page,
          limit: r.limit,
          pages: Math.max(1, Math.ceil(r.total / r.limit)),
        });
      } catch (e) {
        next(e);
      }
    },

    get: async (req, res, next) => {
      try {
        const key = req.params.idOrSlug;
        const item = /^\d+$/.test(key)
          ? await model.findById(key)
          : hasSlug
            ? await model.findBySlug(key)
            : null;
        if (!item || (!req.admin && model.hasStatus && item.status !== 'active')) {
          return error(res, 'Not found', 404);
        }
        return success(res, item);
      } catch (e) {
        next(e);
      }
    },

    create: async (req, res, next) => {
      try {
        const data = { ...req.body };
        if (beforeSave) beforeSave(data);
        if (hasSlug && slugFrom) data.slug = await uniqueSlug(model.table, data.slug || data[slugFrom]);
        const item = await model.create(data);
        return success(res, item, 'Created successfully', 201);
      } catch (e) {
        next(e);
      }
    },

    update: async (req, res, next) => {
      try {
        const old = await model.findById(req.params.id);
        if (!old) return error(res, 'Not found', 404);
        const data = { ...req.body };
        if (beforeSave) beforeSave(data);
        if (hasSlug && slugFrom && (data.slug || data[slugFrom])) {
          data.slug = await uniqueSlug(model.table, data.slug || data[slugFrom], old.id);
        }
        const item = await model.update(old.id, data);
        return success(res, item, 'Updated successfully');
      } catch (e) {
        next(e);
      }
    },

    remove: async (req, res, next) => {
      try {
        const ok = await model.remove(req.params.id);
        if (!ok) return error(res, 'Not found', 404);
        return success(res, null, 'Deleted successfully');
      } catch (e) {
        next(e);
      }
    },
  };
};
