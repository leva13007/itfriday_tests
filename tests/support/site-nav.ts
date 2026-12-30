/**
 * The site's navigation, as shown in the interface: names in both languages and the page each
 * one opens (UA path; the EN page is the same path under /en).
 */
export type NavItem = { ua: string; en: string; path: string };

/** Header menu on desktop, hamburger menu on mobile, in display order. */
export const headerItems: NavItem[] = [
  { ua: 'Стріми', en: 'Streams', path: '/streams/' },
  { ua: 'Спікери', en: 'Speakers', path: '/speakers' },
  { ua: 'Публікації', en: 'Posts', path: '/posts/' },
  { ua: 'Про нас', en: 'About', path: '/about' },
];

/** Internal page links in the site footer. The pages missing from the header are reachable from here. */
export const footerItems: NavItem[] = [
  { ua: 'Стріми', en: 'Streams', path: '/streams/' },
  { ua: 'Публікації', en: 'Posts', path: '/posts/' },
  { ua: 'Розклад', en: 'Schedule', path: '/schedule' },
  { ua: 'Спікери', en: 'Speakers', path: '/speakers' },
  { ua: 'Стати спікером', en: 'Become a speaker', path: '/speak' },
  { ua: 'Про нас', en: 'About', path: '/about' },
  { ua: 'Вікі', en: 'Wiki', path: '/wiki/' },
  { ua: 'Повідомити про проблему', en: 'Report a problem', path: '/issues' },
];

/** The community's channels, linked from the home page and the header. */
export const channels = {
  YouTube: 'https://youtube.com/@zloyleva',
  Twitch: 'https://www.twitch.tv/zloyleva',
  Telegram: 'https://t.me/+QRJNFfHaLxMwYzcy',
  Discord: 'https://discord.gg/ZpWpDQq2EP',
  LinkedIn: 'https://www.linkedin.com/company/it-friday/',
} as const;

/** Matches a page URL. The site serves pages both as "/about" and "/about.html". */
export function urlFor(path: string): RegExp {
  const escaped = path.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return new RegExp(`itfriday\\.community${escaped}${path.endsWith('/') ? '' : '(\\.html)?'}$`);
}
