export interface DocNavItem {
  slug: string
  navKey: string
  sectionKey: string
}

export interface DocNavGroup {
  key: string
  items: DocNavItem[]
}

export const DOC_GROUPS: DocNavGroup[] = [
  {
    key: 'groupGettingStarted',
    items: [
      { slug: '', navKey: 'navIntroduction', sectionKey: 'breadcrumbHome' },
      { slug: 'architecture', navKey: 'navArchitecture', sectionKey: 'navArchitecture' },
      { slug: 'federation', navKey: 'navFederation', sectionKey: 'navFederation' },
    ],
  },
  {
    key: 'groupProtocol',
    items: [
      { slug: 'protocol', navKey: 'navProtocol', sectionKey: 'navProtocol' },
      { slug: 'security', navKey: 'navSecurity', sectionKey: 'navSecurity' },
      { slug: 'voice', navKey: 'navVoice', sectionKey: 'navVoice' },
      { slug: 'apps', navKey: 'navApps', sectionKey: 'navApps' },
    ],
  },
  {
    key: 'groupRunning',
    items: [{ slug: 'self-hosting', navKey: 'navSelfHosting', sectionKey: 'navSelfHosting' }],
  },
  {
    key: 'groupProject',
    items: [
      { slug: 'roadmap', navKey: 'navRoadmap', sectionKey: 'navRoadmap' },
      { slug: 'contributing', navKey: 'navContributing', sectionKey: 'navContributing' },
    ],
  },
]

export const DOC_ORDER = DOC_GROUPS.flatMap((group) => group.items)

export function docsPath(locale: string, slug = ''): string {
  const base = locale === 'ja' ? '/ja/docs' : '/docs'
  return slug ? `${base}/${slug}` : base
}

export function docSlugFromPath(path: string): string {
  const clean = path.replace(/^(\/ja)?\/docs\/?/, '').replace(/\/+$/, '')
  return clean
}

export function docNavItemBySlug(slug: string): DocNavItem | undefined {
  return DOC_ORDER.find((item) => item.slug === slug)
}

export function docPager(locale: string, slug: string) {
  const index = DOC_ORDER.findIndex((item) => item.slug === slug)
  return {
    prev: index > 0 ? DOC_ORDER[index - 1] : null,
    next: index >= 0 && index < DOC_ORDER.length - 1 ? DOC_ORDER[index + 1] : null,
  }
}
