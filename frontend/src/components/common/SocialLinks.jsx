// Social media icons (Admin -> Settings -> Social Links). A network shows only when its URL is filled in.
// Used in the footer (every page) and on the Contact page.
//   <SocialLinks settings={s} />                     icons only
//   <SocialLinks settings={s} className="..." />     extra class for the wrapper
const sv = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true };

export const SOCIAL_NETWORKS = [
  { key: 'instagram_url', name: 'Instagram', color: '#E1306C',
    icon: <svg {...sv}><path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8c-.1-1.6-.4-3-1.6-4.2S17.6 2.2 16 2.1C14.4 2 9.6 2 8 2.1 6.4 2.2 5 2.5 3.8 3.7S2.2 6.4 2.1 8C2 9.6 2 14.4 2.1 16c.1 1.6.4 3 1.6 4.2s2.6 1.5 4.2 1.6c1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.2-1.6s1.5-2.6 1.6-4.2c.1-1.6.1-6.4 0-8zm-2 9.7a3.3 3.3 0 0 1-1.9 1.9c-1.3.5-4.4.4-5.9.4s-4.6.1-5.9-.4a3.3 3.3 0 0 1-1.9-1.9c-.5-1.3-.4-4.4-.4-5.9s-.1-4.6.4-5.9A3.3 3.3 0 0 1 6.2 4c1.3-.5 4.4-.4 5.9-.4s4.6-.1 5.9.4a3.3 3.3 0 0 1 1.9 1.9c.5 1.3.4 4.4.4 5.9s.1 4.6-.4 5.9z" /></svg> },
  { key: 'facebook_url', name: 'Facebook', color: '#1877F2',
    icon: <svg {...sv}><path d="M14 8.5V6.6c0-.9.2-1.4 1.6-1.4H17V2.2C16.6 2.1 15.6 2 14.5 2 12.1 2 10.6 3.4 10.6 6v2.5H8V12h2.6v10H14V12h2.7l.4-3.5H14z" /></svg> },
  { key: 'pinterest_url', name: 'Pinterest', color: '#E60023',
    icon: <svg {...sv}><path d="M12.04 2C6.5 2 3.7 5.97 3.7 9.28c0 2 .76 3.79 2.39 4.45.27.11.5 0 .58-.29l.24-.92c.08-.29.05-.4-.17-.65-.47-.56-.77-1.28-.77-2.3 0-2.96 2.22-5.62 5.77-5.62 3.15 0 4.88 1.92 4.88 4.49 0 3.38-1.5 6.23-3.72 6.23-1.23 0-2.15-1.02-1.86-2.26.35-1.48 1.04-3.08 1.04-4.15 0-.96-.52-1.76-1.58-1.76-1.25 0-2.26 1.3-2.26 3.03 0 1.1.37 1.85.37 1.85l-1.5 6.37c-.45 1.89-.07 4.2-.03 4.44.02.14.2.17.28.07.12-.15 1.62-2.01 2.13-3.86.15-.52.83-3.22.83-3.22.41.78 1.6 1.47 2.87 1.47 3.78 0 6.34-3.44 6.34-8.05C20.32 5.42 16.93 2 12.04 2z" /></svg> },
  { key: 'linkedin_url', name: 'LinkedIn', color: '#0A66C2',
    icon: <svg {...sv}><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zm6.5 0h3.8v1.5h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6v5.4h-4v-4.8c0-1.2 0-2.6-1.6-2.6s-1.8 1.2-1.8 2.5v4.9h-4v-11z" /></svg> },
  { key: 'youtube_url', name: 'YouTube', color: '#FF0000',
    icon: <svg {...sv}><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8zM9.8 15V9l5.8 3-5.8 3z" /></svg> },
  { key: 'twitter_url', name: 'X (Twitter)', color: '#000000',
    icon: <svg {...sv}><path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.2L5.6 21h-3l7.1-8.1L2.2 3h6.2l4.3 5.7L17.8 3zm-1 16.2h1.7L7.3 4.7H5.5l11.3 14.5z" /></svg> },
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
