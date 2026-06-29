const { badRequest } = require('./app-error');

const defaultPage = 1;
const defaultPageSize = 50;
const maxPageSize = 100;

const normalizeQueryInteger = (value, fieldName, fallback, { min, max }) => {
  if (value === undefined) {
    return fallback;
  }

  if (Array.isArray(value) || typeof value === 'object') {
    throw badRequest(`${fieldName} must be a number`);
  }

  const normalized = Number(value);

  if (!Number.isInteger(normalized)) {
    throw badRequest(`${fieldName} must be an integer`);
  }

  if (normalized < min) {
    throw badRequest(`${fieldName} must be at least ${min}`);
  }

  if (normalized > max) {
    throw badRequest(`${fieldName} must be ${max} or less`);
  }

  return normalized;
};

const parsePagination = (query = {}) => ({
  page: normalizeQueryInteger(query.page, 'page', defaultPage, { min: 1, max: Number.MAX_SAFE_INTEGER }),
  pageSize: normalizeQueryInteger(query.pageSize, 'pageSize', defaultPageSize, { min: 1, max: maxPageSize }),
});

const buildPaginationMetadata = ({ page, pageSize }, total) => ({
  page,
  pageSize,
  total,
  totalPages: Math.max(1, Math.ceil(total / pageSize)),
});

const setPaginationHeaders = (res, pagination) => {
  res.set('X-Page', String(pagination.page));
  res.set('X-Page-Size', String(pagination.pageSize));
  res.set('X-Total-Count', String(pagination.total));
  res.set('X-Total-Pages', String(pagination.totalPages));
};

module.exports = {
  buildPaginationMetadata,
  defaultPage,
  defaultPageSize,
  maxPageSize,
  parsePagination,
  setPaginationHeaders,
};
