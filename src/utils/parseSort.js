function parseSort(sortString) {
  if (!sortString) return [];
  return sortString.split(',').map((rule) => {
    const [field, order] = rule.split(':');
    return { [field]: order || 'desc' };
  });
}

module.exports = { parseSort };
