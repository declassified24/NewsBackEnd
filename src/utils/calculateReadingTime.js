const calculateReadingTime = (content) => {
  if (content) {
    const textOnly = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
    const wordCount = textOnly.trim().split(/\s+/).length;
    let readingTime = Math.ceil(wordCount / 200);
    return readingTime;
  }
};
module.exports = { calculateReadingTime };
