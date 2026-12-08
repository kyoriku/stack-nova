// Postgres rejects non-UUID input to a UUID column with an error (MySQL just found no rows),
// so check raw request values before they reach a query
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isUUID = (value) => typeof value === 'string' && UUID_REGEX.test(value);

module.exports = { isUUID };
