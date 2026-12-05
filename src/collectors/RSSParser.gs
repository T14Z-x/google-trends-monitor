const RSSParser = {
  parse(xmlText, country, sourceUrl) {
    const document = XmlService.parse(xmlText);
    const root = document.getRootElement();
    const channel = root.getChild('channel');
    if (!channel) throw new Error('RSS channel element not found.');

    return channel.getChildren('item').map(item => {
      const title = this.childTextByLocalName_(item, 'title');
      if (!title) return null;

      const pubDateText = this.childTextByLocalName_(item, 'pubDate');
      const sourcePublishedAt = pubDateText ? new Date(pubDateText) : null;
      const traffic = this.childTextByLocalName_(item, 'approx_traffic');
      const link = this.childTextByLocalName_(item, 'link');

      return {
        countryCode: country.code,
        country: country.name,
        topic: title.trim(),
        normalizedTopic: this.normalizeTopic_(title),
        traffic: traffic || '',
        sourcePublishedAt: sourcePublishedAt &&
          !isNaN(sourcePublishedAt.getTime()) ? sourcePublishedAt : null,
        sourceUrl: link || sourceUrl
      };
    }).filter(Boolean);
  },

  childTextByLocalName_(element, localName) {
    const children = element.getChildren();
    for (let i = 0; i < children.length; i++) {
      if (children[i].getName() === localName) return children[i].getText();
    }
    return '';
  },

  normalizeTopic_(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
};
