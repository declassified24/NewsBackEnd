'use strict';

const cyrillicToLatinMap = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'yo',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'shch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
  А: 'A',
  Б: 'B',
  В: 'V',
  Г: 'G',
  Д: 'D',
  Е: 'E',
  Ё: 'Yo',
  Ж: 'Zh',
  З: 'Z',
  И: 'I',
  Й: 'Y',
  К: 'K',
  Л: 'L',
  М: 'M',
  Н: 'N',
  О: 'O',
  П: 'P',
  Р: 'R',
  С: 'S',
  Т: 'T',
  У: 'U',
  Ф: 'F',
  Х: 'Kh',
  Ц: 'Ts',
  Ч: 'Ch',
  Ш: 'Sh',
  Щ: 'Shch',
  Ъ: '',
  Ы: 'Y',
  Ь: '',
  Э: 'E',
  Ю: 'Yu',
  Я: 'Ya',
};

const removeDiacritics = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const convertCyrillicToLatin = (text) => {
  return text.replace(/[а-яё]/gi, (char) => {
    return cyrillicToLatinMap[char] || char;
  });
};

const generateBaseSlug = (text) => {
  return removeDiacritics(convertCyrillicToLatin(text))
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

const slugify = async (strapi, text, modelUid, existingId = null) => {
  const dateSuffix = new Date().toLocaleDateString('en-GB').split('/').join('-');

  const baseSlug = `${generateBaseSlug(text)}-${dateSuffix}`;

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const where = { slug };

    if (existingId) {
      where.id = { $ne: existingId };
    }

    const existing = await strapi.entityService.findMany(modelUid, {
      filters: where,
      limit: 1,
    });

    if (!existing || existing.length === 0) break;

    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

const simpleSlugify = (text) => {
  return generateBaseSlug(text);
};

module.exports = {
  slugify,
  simpleSlugify,
  generateBaseSlug,
};
