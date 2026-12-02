# core

App-wide, single-instance code. Pages use it; it never imports from `features`.

| Folder     | Holds                                                                        |
| ---------- | ---------------------------------------------------------------------------- |
| `config/`  | `SiteConfigService`, `ThemeService`, `featureEnabled()` guard                |
| `content/` | `ContentRepository` (interface), `JsonContentRepository`, `DirectoryService` |
| `forms/`   | `FormGateway` (interface) and its WhatsApp / Web3Forms / email adapters      |
| `icons/`   | `APP_ICONS` — every icon the site can show                                   |
| `images/`  | Image loader for optimised WebP files and CDN photos                         |
| `layout/`  | Header, mega-menu, mobile drawer, footer, quick actions, search dialog       |
| `models/`  | TypeScript shapes of `site.config.json` and every content file               |
| `search/`  | Site search index and ranking                                                |
| `seo/`     | `SeoService`: titles, meta tags, Open Graph, JSON-LD                         |

Import with the alias: `import { ContentRepository } from '@core/content/content.repository';`
See `docs/DEVELOPER_GUIDE.md` for the full picture.
