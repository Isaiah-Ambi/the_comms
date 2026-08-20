const PAGE_SIZE = 10;

function getPagination(req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = PAGE_SIZE;
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

function buildPageInfo(page, limit, totalCount) {
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  return {
    page,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
    prevPage: page - 1,
    nextPage: page + 1
  };
}

module.exports = { getPagination, buildPageInfo };