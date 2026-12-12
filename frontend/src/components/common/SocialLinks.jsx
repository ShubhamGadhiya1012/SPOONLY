// Social media icons (Admin -> Settings -> Social Links): Instagram, Facebook, LinkedIn. A network shows only when its URL is filled in.
// Used in the footer (every page) and on the Contact page.
//   <SocialLinks settings={s} />                     icons only
//   <SocialLinks settings={s} className="..." />     extra class for the wrapper
const sv = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true };

export const SOCIAL_NETWORKS = [
  { key: 'instagram_url', name: 'Instagram', color: '#E1306C',
    icon: <svg {...sv}><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.5 3.8 3.7S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4 0-8zm-2 9.7a3.3 3.3 0 0 1-1.9 1.9c-1.3.5-4.4.4-5.9.4s-4.6.1-5.9-.4a3.3 3.3 0 0 1-1.9-1.9c-.5-1.3-.4-4.4-.4-5.9s-.1-4.6.4-5.9A3.3 3.3 0 0 1 6.2 4c1.3-.5 4.4-.4 5.9-.4s4.6-.1 5.9.4a3.3 3.3 0 0 1 1.9 1.9c.5 1.3.4 4.4.4 5.9s.1 4.6-.4 5.9z" /></svg> },
  { key: 'facebook_url', name: 'Facebook', color: '#1877F2',
    icon: <svg {...sv}><path d="M14 8.5V6.6c0-.9.2-1.4 1.6-1.4H17V2.2C16.6 2.1 15.6 2 14.5 2 12.1 2 10.6 3.4 10.6 6v2.5H8V12h2.6v10H14V12h2.7l.4-3.5H14z" /></svg> },
  { key: 'linkedin_url', name: 'LinkedIn', color: '#0A66C2',
    icon: <svg {...sv}><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zm6.5 0h3.8v1.5h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6v5.4h-4v-4.8c0-1.2 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5v4.9h-4v-11z" /></svg> },
];

// "instagram.com/spoonly" or "www.facebook.com/x" -> full https:// link, so it never opens as a page of this site
export const socialHref = (url) => {
  const u = String(url || '').trim();
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  return `https://${u.replace(/^\/+/, '')}`;
};

export const activeSocials = (settings = {}) =>
  SOCIAL_NETWORKS.map((n) => ({ ...n, href: socialHref(settings[n.key]) })).filter((n) => n.href);

export default function SocialLinks({ settings, className = '' }) {
  const list = activeSocials(settings);
  if (!list.length) return null;
  return (
    <ul className={`social-links ${className}`}>
      {list.map((n) => (
        <li key={n.key}>
          <a href={n.href} target="_blank" rel="noopener noreferrer" aria-label={n.name} title={n.name} style={{ '--brand': n.color }}>
            {n.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
