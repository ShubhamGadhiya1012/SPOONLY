// Turns the plain text of a blog post (Admin -> Blogs -> Content) into blocks the article page can style.
//   a short line on its own, no full stop    -> heading
//   lines that start with "1. " / "- "        -> list
//   [image: /uploads/blogs/photo.jpg | caption] -> picture with caption (upload the picture in Admin -> Media)
//   anything else                             -> paragraph
const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

export function parseArticle(text = '') {
  const raw = String(text || '').replace(/\r/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const blocks = [];
  raw.forEach((b, idx) => {
    const img = b.match(/^\[image:\s*([^|\]]+?)\s*(?:\|\s*([^\]]*))?\]$/i);
    if (img) { blocks.push({ type: 'img', src: img[1], caption: (img[2] || '').trim() }); return; }
    const lines = b.split('\n').map((l) => l.trim()).filter(Boolean);
    const ordered = lines.every((l) => /^\d+[.)]\s+/.test(l));
    const bullets = lines.every((l) => /^[-•]\s+/.test(l));
    if (ordered || bullets) {
      const items = lines.map((l) => l.replace(/^(\d+[.)]|[-•])\s+/, ''));
      const next = raw[idx + 1];
      // "1. Ask for a sample" followed by a paragraph = a numbered sub heading
      if (ordered && items.length === 1 && next && !/^\d+[.)]\s+/.test(next)) {
        blocks.push({ type: 'h', text: lines[0], id: slugify(lines[0]) });
      } else blocks.push({ type: ordered ? 'ol' : 'ul', items });
      return;
    }
    const oneLine = lines.length === 1;
    if (oneLine && idx > 0 && b.length <= 80 && !/[.:;?!]$/.test(b)) { blocks.push({ type: 'h', text: b, id: slugify(b) }); return; }
    blocks.push({ type: 'p', text: lines.join(' ') });
  });
  return blocks;
}
