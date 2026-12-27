import type { HLJSApi } from "highlight.js"
import type { MarkdownExit } from "markdown-exit"
import type { NuxtError } from "nuxt/app"
import type {
  Component,
  FunctionalComponent,
  Ref,
  SVGAttributes,
} from "vue"

import type { colorVars } from "./components/ui/colors.ts"

// #region polychrome
interface PolychromeWasmInstance {
  memory: WebAssembly.Memory;
  render(width: number, height: number, time: number, intensity: number, quality: number, pointerX: number, pointerY: number): number;
  getBufferPointer(): number;
  getBufferCapacity(): number;
}

interface PolychromeFrame {
  pixels: Uint8ClampedArray<ArrayBuffer>;
  size: number;
  seconds: number;
  intensity: number;
  pointerX: number;
  pointerY: number;
}

interface PolychromeWorkerConfig {
  loadWasm: (baseURL: string) => Promise<PolychromeWasmInstance | null>;
  fallbackRenderer: (
    buffer: Uint8ClampedArray,
    width: number,
    height: number,
    time: number,
    intensity: number,
    quality: number,
    pointerX: number,
    pointerY: number,
  ) => void;
}

type PolychromeWorkerMessage = PolychromeFrame | { baseURL: string }

interface PolychromeEffectProps {
  /** Whether to light and tilt the supplied image */
  modelValue?: boolean;

  /** Cap on the device pixel ratio of the finished material */
  maxDpr?: number;

  /** Switch the metallic foil to a colour-shifting hologram */
  alt?: boolean;
}

interface PolychromeFieldOffsets {
  part1X: number;
  part1Y: number;
  part2X: number;
  part2Y: number;
  part3X: number;
  part3Y: number;
}
// #endregion polychrome

// #region composables
type ScreenSize = "xs" | "sm" | "md" | "lg" | "xl" | "xxl"

type ImageTuple = readonly [src: string, width: string, height: string]

type ColorTheme = "dark" | "light"

interface PageMetadata {
  title: () => string;
  description: () => string;
  image?: ImageTuple;
  glowColor?: string | false;
  tags?: string[];
}

type SoundscapeNote = [offset: number, pitch: number]

interface SoundscapeTrack {
  source: AudioBufferSourceNode;
  level: GainNode;
}
// #endregion composables

// #region projects
type ProjectPageConfig = {
  repo: string;
  branch: string;
  path: string;
}

type GithubRepoResponse = {
  full_name: string;
  description: string | null;
}

type ProjectData = {
  repo: string;
  branch: string;
  path: string;
  name: string;
  description: string;
}

type ProjectSearch<T> = (query: string) => T[]

interface GithubUserStats {
  public_repos: number;
}

type ProjectAction = {
  text: string;
  link: string;
  icon: Component;
}

interface GithubRepoStats {
  stargazers_count: number;
  forks_count: number;
}

interface LanguageStats {
  language: string;
  linesOfCode: number;
}

interface SearchableProject {
  title: string;
  slug: string;
  description: string;
  link: string;
  actions: ProjectAction[];
}
// #endregion projects

// #region blog posts
interface BlogPostMeta {
  id: string;
  title: string;
  date: string;
  tags: string[];
  path: string;
  link: string;
  excerpt: string;
  reading_time?: string;
}

interface BlogFilters {
  search?: string;
  tags?: string[];
  tagGroups?: string[][];
  before?: string;
  after?: string;
  at?: string;
}

interface PaginationInfo {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

interface FrontmatterMeta {
  "article:published_time": Date;
  "description": string;
  "summary": string;
  "tags": string;
  "id": number;
  "reading_time": string;
}

type MetaEntry = { [K in keyof FrontmatterMeta]: {
  name: K; content: FrontmatterMeta[K];
} }[keyof FrontmatterMeta]

interface Frontmatter {
  title: string;
  meta: MetaEntry[];
}

interface FileInfo {
  year: string;
  month: string;
  day: string;
  slug: string;
}

type MarkdownModule = { "default": Component }

interface ParsedBlogSearch {
  term: string;
  filters: Omit<BlogFilters, "search"> & {
    tags: string[];
    tagGroups: string[][];
  };
}

type ParsedPost = {
  post: BlogPostMeta;
  markdownContent: string;
  publishedTime: number;
  pagefindMeta: Record<string, string>;
  pagefindTags: string[];
}

type DateMode = "before" | "after" | "at"

type BlogQueryValue = string | Array<string | null> | null | undefined

type BlogFilterInput = Partial<BlogFilters> & { tag?: string | string[] }

interface BlogPostTiming {
  publishedTime: string;
  readingTime: string;
}

interface DateParts {
  year: number;
  month: number;
  day: number;
}

interface AdjacentPost {
  rel: "prev" | "next";
  post: BlogPostMeta;
}

interface PublishedDate {
  date: string;
  link: string;
}

interface ParsedBlogData {
  blogParsed: ParsedPost[];
  telegramParsed: ParsedPost[];
}

type MarkRendered = () => void
// #endregion blog posts

// #region docfind
interface DocfindSchema {
  title: string;
  category: string;
  href: string;
  body: string;
  keywords?: string[];
}

type DocfindResult = Omit<DocfindSchema, "keywords">

type DocfindModule = {
  "default": (term: string, limit?: number) => DocfindResult[] | Promise<DocfindResult[]>;
  "init": () => Promise<void>;
}
// #endregion docfind

// #region ui
type UiColor = keyof typeof colorVars

type UiTooltipPlacement = "top" | "bottom" | "left" | "right"

interface UiAlertProps {
  /** Visual style of the alert */
  type?: "info" | "success" | "warning" | "error";

  /** Optional text content to render, if omitted the default slot is used */
  text?: string;
}

interface UiAppBarProps {
  /** Whether the background gets transparent */
  invisible?: boolean;

  /** Allow clicks to pass through the bar except on its controls */
  hitThrough?: boolean;
}

interface UiBannerProps {
  /** Color theme applied to the banner background */
  color?: UiColor;

  /** Optional icon displayed in the prepend slot by default */
  icon?: Component;
}

interface UiButtonProps {
  /**
   * Size of the button
   * @default "md"
   */
  size?: "sm" | "md" | "lg";

  /** Label that takes precedence over the default slot and is hidden in icon-only mode */
  text?: string;

  /** Destination passed to NuxtLink for navigation and prefetching */
  link?: string;

  /** The color of the button */
  color?: UiColor;

  /** Hover color, defaults to `color` */
  hoverColor?: UiColor;

  /**
   * - `elevated` uses a translucent fill and a small shadow
   * - `outlined` adds a colored inner border to a transparent background
   * - `tonal` tints the background with the provided color
   * - `flat` has a transparent background and no shadow
   * - `frosted` uses translucent glass with a refractive edge where supported
   * @default "elevated"
   */
  variant?: "elevated" | "outlined" | "tonal" | "flat" | "frosted";

  /** Pin a floating action button to the selected corner, with `true` defaulting to `bottom right` */
  fab?: boolean | "bottom right" | "bottom left" | "top right" | "top left";

  /** Center an icon in a circular button, hiding the label unless the button expands */
  icon?: Component;

  /** Inserts an icon before the text */
  prependIcon?: Component;

  /** Inserts an icon after the text */
  appendIcon?: Component;

  /** Disables any interaction with the button */
  disabled?: boolean;

  /** Aria label for accessibility */
  aria?: string;

  /** Reveal the label to the right of the required `icon` on hover or focus */
  expandable?: boolean;

  /** If the button is in an expanded state (for expandable buttons) */
  expanded?: boolean;
}

type UiButtonGroupValue = string | number

interface UiButtonGroupOption {
  label?: string;
  value: UiButtonGroupValue;
  icon?: Component;
  aria?: string;
}

interface UiButtonGroupProps {
  options: readonly UiButtonGroupOption[];
  modelValue: UiButtonGroupValue;
  aria?: string;
}

type UiButtonGroupEmits = (e: "update:modelValue" | "change", value: UiButtonGroupValue) => void

interface UiCardProps {
  /**
   * Visual style of the card surface
   * - `elevated` : default with shadow
   * - `outlined` : inner border, subtle bg
   * - `flat` : no shadow, transparent bg
   */
  variant?: "elevated" | "outlined" | "flat";

  /** Maximum width for the card container (px or any CSS size) */
  maxWidth?: string | number;

  /** Display or not the actions slot */
  actions?: boolean;

  /** Small variant, no content padding */
  small?: boolean;
}

interface UiCheckboxProps {
  /** The checked state of the checkbox (v-model) */
  modelValue?: boolean;

  /** Optional color theme for the control */
  color?: UiColor;

  /** Render as a toggle (switch) instead of a square checkbox */
  toggle?: boolean;

  /** When true, shows an indeterminate state (only for the default checkbox) */
  indeterminate?: boolean;

  /** Disable interaction */
  disabled?: boolean;

  /** Optional label text when no default slot is provided */
  label?: string;

  /** Checkbox ID */
  id?: string;

  /** Checkbox name */
  name?: string;

  /** Checkbox value */
  value?: string;

  /** Aria label when no visible label is present */
  aria?: string;
}

type UiCheckboxEmits = {
  (e: "update:modelValue" | "change", value: boolean): void;
  (e: "focus" | "blur"): void;
}

interface UiColProps {
  /** Number of columns (1-12) the col spans on xs screens */
  cols?: number | string;

  /** Number of columns (1-12) on md (>= 960px) screens */
  md?: number | string;

  /** Number of columns (1-12) on lg (>= 1280px) screens */
  lg?: number | string;

  /** Cross-axis alignment for content */
  align?: "start" | "center" | "end";
}

interface UiDividerProps {
  /** Makes the divider vertical */
  vertical?: boolean;
}

interface UiIconProps {
  /** The icon component to render */
  icon?: Component;

  /** The size of the icon, ex "1em", "24px", "1.5rem", ... Defaults to "1em" */
  size?: string;
}

interface UiListProps {
  /** Disables the minimum width */
  compact?: boolean;
}

interface UiListItemProps {
  /** Marks the list item as active (highlighted) */
  active?: boolean;

  /** Disables hover effect */
  noHover?: boolean;
}

interface UiMenuProps {
  /** Use this to avoid closing the menu when clicking on the activator */
  clickToClose?: boolean;

  /** Apply a frosted glass effect to the menu background */
  frosted?: boolean;
}

interface OdometerStat {
  id: number;
  name: string;
  value: number | Ref<number>;
  icon?: FunctionalComponent<SVGAttributes>;
}

interface UiOdometerProps {
  stats: OdometerStat[];
}

interface UiPageCoverProps {
  /** Visible title above the page content, with optional actions in the default slot */
  title: string;
}

interface UiProgressCircularProps {
  /** Progress percentage (0-100) when determinate */
  modelValue?: number;

  /** Shows an indeterminate spinner */
  indeterminate?: boolean;

  /** Size in pixels of the spinner square */
  size?: number;

  /** Stroke width for the circle in pixels */
  width?: number;

  /** CSS color for the progress stroke */
  color?: string;
}

interface UiReadmeRendererProps {
  name: string;
  branch?: string;
  path?: string;
}

interface UiRowProps {
  /** Align items on the cross axis */
  align?: "start" | "center" | "end" | "stretch";

  /** Justify content on the main axis */
  justify?: "start" | "center" | "end" | "space-between" | "space-around" | "space-evenly";

  /** Align multi-line content on the cross axis */
  alignContent?: "start" | "center" | "end" | "stretch";
}

interface UiSearchBarProps {
  modelValue: string;
  placeholder?: string;
  isSticky?: boolean;
  hasClearButton?: boolean;
  clearText?: string;
  showHelp?: boolean;
  helpText?: string;

  /** Accessible name and hover text of the help toggle */
  helpLabel?: string;
}

type UiSearchBarEmits = {
  "update:modelValue": [value: string];
  "clear": [];
}

interface UiShowcaseProps {
  /** Controls whether the image slot is rendered */
  image?: string;

  /** Alternative text for the image */
  alt?: string;

  /** Optional destination for the title link */
  link?: string;

  /** Controls whether the actions slot is rendered */
  actions?: boolean;

  /** Aria label for the title link (when link is provided) */
  aria?: string;
}

interface UiStepperVerticalProps {
  /** Approximate number of visible items before the list scrolls, based on desktop row heights */
  maxItems?: number;
}

interface UiStepperVerticalItemProps {
  /** Primary heading for the step item */
  title: string;

  /** Secondary descriptive text under the title */
  subtitle?: string;

  /** Optional icon shown in the step marker */
  icon?: Component;

  /** Foreground color applied to the item content and borders */
  color?: string;

  /** Background color applied behind the item and marker */
  bgColor?: string;
}

interface UiTabProps {
  /** Label shown on the tab header button */
  text: string;

  /** Unique value identifying the tab */
  value: string | number;

  /** Currently active tab value */
  currentValue?: string | number | null;
}

type UiTabEmits = (e: "select", value: string | number) => void

interface UiTabPanelProps {
  /** The value associated with this panel */
  value: string | number;

  /** Currently active tab value */
  currentValue?: string | number | null;
}

interface UiTabsProps {
  /** Current active tab value */
  modelValue: string | number;

  /** Optional color for the active tab */
  color?: UiColor;

  /** Alignment for the tab headers */
  alignTabs?: "left" | "center" | "right";
}

type UiTabsEmits = (e: "update:modelValue", value: string | number) => void

interface UiTextFieldProps {
  modelValue?: string | number;
  type?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
}

type UiTextFieldEmits = {
  "update:modelValue": [value: string];
  "focus": [event: FocusEvent];
  "blur": [event: FocusEvent];
}

interface UiThemeButtonProps {
  /** Reveal the new page theme from the top right, leaving the skyline to handle its own palette fade by default */
  reveal?: boolean;
}

interface UiTooltipProps {
  /** Tooltip text to display */
  text: string;

  /** Preferred location around the activator */
  location?: UiTooltipPlacement;

  /** Whether the tooltip should activate on click or on hover (default) */
  activateOnClick?: boolean;

  /** Gap between the tooltip and the activator in pixels */
  gap?: number;

  /** Viewport padding when clamping in pixels */
  padding?: number;
}

interface UiTooltipRect {
  x: number;
  y: number;
  tw: number;
  th: number;
}

interface UiWordmarkProps {
  /** Blink the final orange dot while the wordmark is in motion or displayed in the hero */
  blink?: boolean;

  /** Reveal each letter in turn, with the dot advancing to the next position */
  typing?: boolean;
}
// #endregion ui

// #region components
type ContributionType = "pr" | "issue"

interface ConsentMenuBounds {
  trigger: DOMRect;
  menu: DOMRect;
}

interface WordmarkPlacement {
  x: number;
  y: number;
  scale: number;
}

interface ProjectActionsProps {
  /** Links to the repository, packages, demo and documentation, in display order */
  actions: ProjectAction[];

  /** Identifies repeated actions in the projects directory for screen readers */
  title?: string;
}

interface ProjectPageProps {
  name: string;
  image?: ImageTuple;
  glowColor?: string | false;
  branch?: string;
  path?: string;
}

interface BlogArchiveProps {
  /** Use Telegram posts and feeds instead of the blog */
  isTelegram: boolean;
}

interface OgImageProps {
  title?: string;
  description?: string;
  image?: ImageTuple;
  path?: string;
  domain?: string;
  glowColor?: string | false;
}

interface ErrorPageProps {
  error: NuxtError;
}

interface PrerenderItem {
  link?: string;
}
// #endregion components

// #region markdown
type ResolvedVideoOptions = Required<Omit<MarkdownVideoTagOptions, "attrs" | "className" | "poster" | "validateSrc">> & Pick<MarkdownVideoTagOptions, "attrs" | "className" | "poster">

type VideoAttributeValue = boolean | number | string | null | undefined

type VideoAttributeRecord = Record<string, VideoAttributeValue>

interface MarkdownVideoTagOptions {
  /**
   * Add a `controls` attribute to generated `<video>` tags.
   *
   * @default true
   */
  controls?: boolean;

  /**
   * Add a `preload` attribute. Set to `false` to omit it.
   *
   * @default "metadata"
   */
  preload?: "auto" | "metadata" | "none" | false;

  /**
   * Add an `autoplay` attribute.
   *
   * @default false
   */
  autoplay?: boolean;

  /**
   * Add a `loop` attribute.
   *
   * @default false
   */
  loop?: boolean;

  /**
   * Add a `muted` attribute.
   *
   * @default false
   */
  muted?: boolean;

  /**
   * Add a `playsinline` attribute.
   *
   * @default true
   */
  playsInline?: boolean;

  /**
   * Add a `poster` attribute.
   */
  poster?: string;

  /**
   * Extra class names for generated `<video>` tags.
   */
  className?: string;

  /**
   * Extra attributes for generated `<video>` tags.
   */
  attrs?: VideoAttributeRecord;

  /**
   * Copy the video label into `aria-label` when the video has no explicit aria label.
   *
   * @default true
   */
  labelAsAriaLabel?: boolean;

  /**
   * Validate the parsed video source before emitting a token.
   * Defaults to the markdown-exit link validator.
   */
  validateSrc?: (src: string) => boolean;
}

type MarkdownRenderer = (content: string) => Promise<string>

type HighlightPluginOptions = {
  hljs: HLJSApi;
  inline: boolean;
}

type HighlightPlugin = (md: MarkdownExit, options?: HighlightPluginOptions) => void
// #endregion markdown

// #region rouen
type WindowPane = [x: number, y: number, width: number, height: number, offset: number]

type SpritePosition = [x: number, y: number]

type RouenTheme = "Day" | "Dusk"

type RouenPalette = Lowercase<RouenTheme>

type SpriteTile = {
  file: string;
  x: number;
  y: number;
  frameWidth: number;
  frameHeight: number;
  frames: number;
}

type PhotoCraftLayer = {
  id: number;
  name: string;
  kind: string;
  children?: PhotoCraftLayer[];
}

type PhotoCraftDocument = {
  layers: PhotoCraftLayer[];
  width: number;
  height: number;
  layerComps: {
    id: number;
    name: string;
  }[];
}

type PixelRect = [number, number, number, number]

type SpritePlane = [name: string, x: number, y: number, width: number, height: number, count: number, u: number, v: number]

type SpriteFrame = {
  layer: string;
  file: string;
  crop: string;
  box: PixelRect;
  tile: string;
  offset: number;
}

type PixelBuffer = Uint32Array

interface PhotoCraftLayerExport {
  files: string[];
  skipped: string[];
}
// #endregion rouen

// #region pagefind
// grabbed from https://github.com/Pagefind/pagefind/blob/main/pagefind_web_js/types/index.d.ts & https://github.com/Pagefind/pagefind/blob/main/pagefind_web_js/lib/search_wrapper.ts
/** Global index options that can be passed to pagefind.options() */
type PagefindIndexOptions = {
  /** Overrides the URL path that Pagefind uses to load its search bundle */
  basePath?: string;

  /** Appends the given baseURL to all search results. May be a path, or a full domain */
  baseUrl?: string;

  /** The maximum length of excerpts that Pagefind should generate for search results. Default to 30 */
  excerptLength?: number;

  /**
   * Multiply all rankings for this index by the given weight.
   *
   * Only applies in multisite setups, where one site should rank higher or lower than others.
   */
  indexWeight?: number;

  /**
   * Merge this filter object into all search queries in this index.
   *
   * Only applies in multisite setups.
   */
  mergeFilter?: object;

  /**
   * If set, will add the search term as a query parameter under this key, for use with Pagefind's highlighting script.
   */
  highlightParam?: string;
  language?: string;

  /**
   * Whether an instance of Pagefind is the primary index or not (for multisite).
   *
   * This is set for you automatically, so it is unlikely you should set this directly.
   */
  primary?: boolean;

  /**
   * Provides the ability to fine tune Pagefind's ranking algorithm to better suit your dataset.
   */
  ranking?: PagefindRankingWeights;

  /**
   * If set, diacritics are treated as fully distinct words.
   * This means searching for "café" will only match pages containing "café", not "cafe".
   * When false (default), diacritics are normalized and all variants match,
   * with ranking.diacriticSimilarity applied to favor close matches.
   */
  exactDiacritics?: boolean;

  /**
   * Force Pagefind to run on the main thread instead of using a web worker.
   *
   * By default, Pagefind will use a web worker for search operations when available,
   * falling back to the main thread if workers are not supported or fail to initialize.
   */
  noWorker?: boolean;

  /**
   * If set, replaces the default cache-busting timestamp on the metadata request
   * with a fixed string. Useful for PWAs and offline-capable sites so that
   * a service worker can cache the request. Change this value each time
   * you rebuild your site.
   *
   * The search index itself is unaffected and can always be cached.
   */
  metaCacheTag?: string;
}

type PagefindRankingWeights = {
  /**
    Controls page ranking based on similarity of terms to the search query (in length).
    Increasing this number means pages rank higher when they contain words very close to the query,
    e.g. if searching for `part` then `party` will boost a page higher than one containing `partition`.
    Minimum value is 0.0, where `party` and `partition` would be viewed equally.
  */
  termSimilarity?: number;

  /**
    Controls how much effect the average page length has on ranking.
    Maximum value is 1.0, where ranking will strongly favour pages that are shorter than the average page on the site.
    Minimum value is 0.0, where ranking will exclusively look at term frequency, regardless of how long a document is.
  */
  pageLength?: number;

  /**
    Controls how quickly a term saturates on the page and reduces impact on the ranking.
    Maximum value is 2.0, where pages will take a long time to saturate, and pages with very high term frequencies will take over.
    As this number trends to 0, it does not take many terms to saturate and allow other parameters to influence the ranking.
    Minimum value is 0.0, where terms will saturate immediately and results will not distinguish between one term and many.
  */
  termSaturation?: number;

  /**
    Controls how much ranking uses term frequency versus raw term count.
    Maximum value is 1.0, where term frequency fully applies and is the main ranking factor.
    Minimum value is 0.0, where term frequency does not apply, and pages are ranked based on the raw sum of words and weights.
    Values between 0.0 and 1.0 will interpolate between the two ranking methods.
    Reducing this number is a good way to boost longer documents in your search results, as they no longer get penalized for having a low term frequency.
    */
  termFrequency?: number;

  /**
    Controls how much boost is applied when the search query diacritics match the indexed word exactly.
    At 1.0, searching for "café" will boost pages containing "café" by 100% over pages containing "cafe".
    At 0.0, no boost is applied and all diacritic variants are treated equally.
    Must be >= 0
  */
  diacriticSimilarity?: number;

  /**
    Controls boost weights for metadata field matches.
    Keys are meta field names (e.g., "title", "description").
    Increasing values boost scores when a search term matches in that meta field.
    Default: {"title": 5.0} meaning title matches get 5x boost.
    Provided weights are merged with defaults.
    Example: { description: 2.0 } — adds description boost while keeping the default title boost.
  */
  metaWeights?: Record<string, number>;
}

/** Options that can be passed to pagefind.search() */
type PagefindSearchOptions = {
  /** If set, this call will load all assets but return before searching. Prefer using pagefind.preload() instead */
  preload?: boolean;

  /** Add more verbose console logging for this search query */
  verbose?: boolean;

  /** The set of filters to execute with this search. Input type is extremely flexible, see the filtering docs for details */
  filters?: object;

  /** The set of sorts to use for this search, instead of relevancy */
  sort?: object;
}

/** Filter counts returned from pagefind.filters(), and alongside results from pagefind.search() */
type PagefindFilterCounts = Record<string, Record<string, number>>

/** The main results object returned from a call to pagefind.search() */
type PagefindSearchResults = {
  /** All pages that match the search query and filters provided */
  results: PagefindSearchResult[];

  /** How many results would there have been if you had omitted the filters */
  unfilteredResultCount: number;

  /** Given the query and filters provided, how many remaining results are there under each filter? */
  filters: PagefindFilterCounts;

  /** If the searched filters were removed, how many total results for each filter are there? */
  totalFilters: PagefindFilterCounts;

  /** Information on how long it took Pagefind to execute this query */
  timings: {
    preload: number;
    search: number;
    total: number;
  };

  /** Verbose information on stemming returned in the Pagefind Playground */
  search_keywords?: string[];

  /** Verbose query term IDF breakdown returned in the Pagefind Playground */
  query_term_idfs?: PagefindQueryTermIdf[];
}

/** Query term IDF info for playground mode */
type PagefindQueryTermIdf = {
  /** The search term (stemmed form) */
  term: string;

  /** IDF value for this term */
  idf: number;
}

/** The main results object returned from a call to pagefind.search() */
type PagefindIndexesSearchResults = {
  /** All pages that match the search query and filters provided */
  results: PagefindSearchResult[];

  /** How many results would there have been if you had omitted the filters */
  unfilteredResultCount: number;

  /** Given the query and filters provided, how many remaining results are there under each filter? */
  filters: PagefindFilterCounts;

  /** If the searched filters were removed, how many total results for each filter are there? */
  totalFilters: PagefindFilterCounts;

  /** Information on how long it took Pagefind to execute this query */
  timings: {
    preload: number;
    search: number;
    total: number;
  }[];

  /** Verbose information on stemming returned in the Pagefind Playground */
  search_keywords?: string[];

  /** Verbose query term IDF breakdown returned in the Pagefind Playground */
  query_term_idfs?: PagefindQueryTermIdf[];

  /** Verbose information on what environment the Pagefind search was executed in [worker, mainthread] */
  search_environment?: string;
}

/** A single result from a search query, before actual data has been loaded */
type PagefindSearchResult = {
  /** Pagefind's internal ID for this page, unique across the site */
  id: string;

  /** Pagefind's internal score for your query matching this page, that is used when ranking these results */
  score: number;

  /** The locations of all matching words in this page */
  words: number[];

  /** Verbose information returned in the Pagefind playground mode */
  params?: PagefindTermParams;

  /** Verbose information returned in the Pagefind playground mode */
  scores?: PagefindTermScore[];

  /**
   * Which metadata fields (e.g., "title", "author") matched the search query.
   * Present when search terms were found in metadata fields, allowing consumers to
   * indicate matches came from metadata rather than body content.
   */
  matchedMetaFields?: string[];

  /** Verbose metadata scoring returned in the Pagefind Playground */
  verbose_meta_scores?: PagefindMetaScore[];

  /**
   * Calling data() loads the final data fragment needed to display this result.
   *
   * Only call this when you need to display the data, rather than all at once.
   * (e.g. one page as a time, or in a scroll listener)
   * */
  data: () => Promise<PagefindSearchFragment>;
}

type PagefindTermParams = {
  /** Length of this result */
  document_length: number;

  /** Average page length */
  average_page_length: number;

  /** Total pages */
  total_pages: number;
}

type PagefindTermScore = {
  /** Term */
  search_term: string;

  /** Inverse document frequency for term — how common is this word */
  idf: number;

  /** Term frequency, saturating */
  saturating_tf: number;

  /** Term frequency, raw counts */
  raw_tf: number;

  /** Pagefind output term frequency */
  pagefind_tf: number;

  /** Final score for term */
  score: number;

  /** Input parameters used for the score */
  params: PagefindTermScoreParams;
}

type PagefindTermScoreParams = {
  /** Weighted term frequency */
  weighted_term_frequency: number;

  /** Pages containing term */
  pages_containing_term: number;

  /** Length bonus */
  length_bonus: number;
}

/** Verbose metadata scoring info returned in the Pagefind Playground */
type PagefindMetaScore = {
  /** Metadata field name */
  field_name: string;

  /** Configured weight for this field */
  field_weight: number;

  /** Which search terms matched in this field */
  matched_terms: string[];

  /** Sum of IDF for matched terms */
  matched_idf: number;

  /** Total IDF across all query terms */
  query_total_idf: number;

  /** Coverage ratio (matched_idf / query_total_idf) */
  coverage: number;

  /** Final boost contribution from this field */
  coverage_boost: number;
}

/** The useful data Pagefind provides for a search result */
type PagefindSearchFragment = {
  /** Pagefind's processed URL for this page. Will include the baseUrl if configured */
  url: string;

  /** Pagefind's unprocessed URL for this page */
  raw_url?: string;

  /** The full processed content text of this page */
  content: string;

  /** Internal type — ignore for now */
  raw_content?: string;

  /** The processed excerpt for this result, with matching terms wrapping in `<mark>` elements */
  excerpt: string;

  /** The processed excerpt for this result, without any `<mark>` elements wrapping matching terms */
  plain_excerpt: string;

  /**
   * What regions of the page matched this search query?
   *
   * Precalculates based on h1->6 tags with IDs, using the text between each.
   */
  sub_results: PagefindSubResult[];

  /** How many total words are there on this page? */
  word_count: number;

  /** The locations of all matching words in this page */
  locations: number[];

  /**
   * The locations of all matching words in this page,
   * paired with data about their weight and relevance to this query
   */
  weighted_locations: PagefindWordLocation[];

  /** The filter keys and values this page was tagged with */
  filters: Record<string, string[]>;

  /** The metadata keys and values this page was tagged with */
  meta: Record<string, string>;

  /**
   * The raw anchor data that Pagefind used to generate sub_results.
   *
   * Contains _all_ elements that had IDs on the page, so can be used to
   * implement your own sub result calculations with different semantics.
   */
  anchors: PagefindSearchAnchor[];
}

/** Data for a matched section within a page */
type PagefindSubResult = {
  /**
   * Title of this sub result — derived from the heading content.
   *
   * If this is a result for the section of the page before any headings with IDs,
   * this will be the same as the page's meta.title value.
   */
  title: string;

  /**
   * Direct URL to this sub result, comprised of the page's URL plus the hash string of the heading.
   *
   * If this is a result for the section of the page before any headings with IDs,
   * this will be the same as the page URL.
   */
  url: string;

  /** The locations of all matching words in this segment */
  locations: number[];

  /**
   * The locations of all matching words in this segment,
   * paired with data about their weight and relevance to this query
   */
  weighted_locations: PagefindWordLocation[];

  /** The processed excerpt for this segment, with matching terms wrapping in `<mark>` elements */
  excerpt: string;

  /** The processed excerpt for this segment, without any `<mark>` elements wrapping matching terms */
  plain_excerpt: string;

  /**
   * Raw data about the anchor element associated with this sub result.
   *
   * The omission of this field means this sub result is for text found on the page
   * before the first heading that had an ID.
   */
  anchor?: PagefindSearchAnchor;
}

/** Information about a matching word on a page */
type PagefindWordLocation = {
  /** The weight that this word was originally tagged as */
  weight: number;

  /**
   * An internal score that Pagefind calculated for this word.
   *
   * The absolute value is somewhat meaningless, but the value can be used
   * in comparison to other values in this set of search results to perform custom ranking.
   */
  balanced_score: number;

  /**
   * The index of this word in the result content.
   *
   * Splitting the content key by whitespacing and indexing by this number
   * will yield the correct word.
   */
  location: number;

  /**
   * Verbose word information returned when running Pagefind in playground mode.
   */
  verbose?: PagefindVerboseWordLocation;
}

/** Verbose playground information about a matching word on a page */
type PagefindVerboseWordLocation = {
  /**
   * The indexed string for this word, usually stemmed.
   */
  word_string: string;

  /**
   * The scoring bonus this word received based on length similarity to a search term.
   */
  length_bonus: number;
}

/**
 * An independent Pagefind instance returned by createInstance().
 * Each instance has its own configuration and search state.
 * All instances share a single web worker and WASM module internally.
 */
type PagefindInstance = {
  /** Update options for this instance */
  options: (opts: PagefindIndexOptions) => Promise<void>;

  /** Wait for this instance to finish initializing (WASM load, etc.) */
  init: () => Promise<void>;

  /** Destroy this instance and terminate its worker */
  destroy: () => Promise<void>;

  /** Merge an additional index into this instance */
  mergeIndex: (
    indexPath: string,
    options: PagefindIndexOptions,
  ) => Promise<void>;

  /** Search this instance's index */
  search: (
    term: string,
    options?: PagefindSearchOptions,
  ) => Promise<PagefindIndexesSearchResults>;

  /** Debounced search — returns null if superseded by a newer call */
  debouncedSearch: (
    term: string,
    options?: PagefindSearchOptions,
    debounceTimeoutMs?: number,
  ) => Promise<PagefindIndexesSearchResults | null>;

  /** Preload index chunks for a search term without returning results */
  preload: (term: string, options?: PagefindSearchOptions) => Promise<void>;

  /** Retrieve all available filter values and counts */
  filters: () => Promise<PagefindFilterCounts>;
}

/** Raw data about elements with IDs that Pagefind encountered when indexing the page */
type PagefindSearchAnchor = {
  /** What element type was this anchor? e.g. `h1`, `div` */
  element: string;

  /** The raw id="..." attribute contents of the element */
  id: string;

  /**
   * The text content of this element.
   *
   * In order to prevent repeating most of the page data for every anchor,
   * Pagefind will only take top level text nodes, or text nodes nested within
   * inline elements such as <a> and <span>.
   */
  text?: string;

  /**
   * The position of this anchor in the result content.
   * Splitting the content key by whitespacing and indexing by this number
   * will yield the first word indexed after this element's ID was found.
   */
  location: number;
}

type PagefindModule = {
  init: () => Promise<void>;
  waitForInit: () => Promise<void>;
  options: (options: PagefindIndexOptions) => Promise<void>;
  enterPlaygroundMode: () => Promise<void>;
  mergeIndex: (indexPath: string, options?: PagefindIndexOptions) => Promise<void>;
  search: (term: string, options?: PagefindSearchOptions) => Promise<PagefindIndexesSearchResults>;
  debouncedSearch: (term: string, options?: PagefindSearchOptions, debounceTimeoutMs?: number) => Promise<PagefindIndexesSearchResults | null>;
  preload: (term: string, options?: PagefindSearchOptions) => Promise<void>;
  filters: () => Promise<PagefindFilterCounts>;
  destroy: () => Promise<void>;
}
// #endregion pagefind

export type {
  PolychromeWasmInstance,
  PolychromeFrame,
  PolychromeWorkerConfig,
  PolychromeWorkerMessage,
  PolychromeEffectProps,
  PolychromeFieldOffsets,
  ScreenSize,
  ImageTuple,
  ColorTheme,
  PageMetadata,
  SoundscapeNote,
  SoundscapeTrack,
  ProjectPageConfig,
  GithubRepoResponse,
  ProjectData,
  ProjectSearch,
  GithubUserStats,
  ProjectAction,
  GithubRepoStats,
  LanguageStats,
  SearchableProject,
  BlogPostMeta,
  BlogFilters,
  PaginationInfo,
  FrontmatterMeta,
  Frontmatter,
  FileInfo,
  MarkdownModule,
  ParsedBlogSearch,
  ParsedPost,
  DateMode,
  BlogQueryValue,
  BlogFilterInput,
  BlogPostTiming,
  DateParts,
  AdjacentPost,
  PublishedDate,
  ParsedBlogData,
  MarkRendered,
  DocfindSchema,
  DocfindResult,
  DocfindModule,
  UiColor,
  UiTooltipPlacement,
  UiAlertProps,
  UiAppBarProps,
  UiBannerProps,
  UiButtonProps,
  UiButtonGroupValue,
  UiButtonGroupOption,
  UiButtonGroupProps,
  UiButtonGroupEmits,
  UiCardProps,
  UiCheckboxProps,
  UiCheckboxEmits,
  UiColProps,
  UiDividerProps,
  UiIconProps,
  UiListProps,
  UiListItemProps,
  UiMenuProps,
  OdometerStat,
  UiOdometerProps,
  UiPageCoverProps,
  UiProgressCircularProps,
  UiReadmeRendererProps,
  UiRowProps,
  UiSearchBarProps,
  UiSearchBarEmits,
  UiShowcaseProps,
  UiStepperVerticalProps,
  UiStepperVerticalItemProps,
  UiTabProps,
  UiTabEmits,
  UiTabPanelProps,
  UiTabsProps,
  UiTabsEmits,
  UiTextFieldProps,
  UiTextFieldEmits,
  UiThemeButtonProps,
  UiTooltipProps,
  UiTooltipRect,
  UiWordmarkProps,
  ContributionType,
  ConsentMenuBounds,
  WordmarkPlacement,
  ProjectActionsProps,
  ProjectPageProps,
  BlogArchiveProps,
  OgImageProps,
  ErrorPageProps,
  PrerenderItem,
  ResolvedVideoOptions,
  VideoAttributeValue,
  VideoAttributeRecord,
  MarkdownVideoTagOptions,
  MarkdownRenderer,
  HighlightPlugin,
  WindowPane,
  SpritePosition,
  RouenPalette,
  SpriteTile,
  PhotoCraftLayer,
  PhotoCraftDocument,
  PixelRect,
  SpritePlane,
  SpriteFrame,
  PixelBuffer,
  RouenTheme,
  PhotoCraftLayerExport,
  PagefindIndexOptions,
  PagefindRankingWeights,
  PagefindSearchOptions,
  PagefindFilterCounts,
  PagefindSearchResults,
  PagefindQueryTermIdf,
  PagefindIndexesSearchResults,
  PagefindSearchResult,
  PagefindTermParams,
  PagefindTermScore,
  PagefindTermScoreParams,
  PagefindMetaScore,
  PagefindSearchFragment,
  PagefindSubResult,
  PagefindWordLocation,
  PagefindVerboseWordLocation,
  PagefindInstance,
  PagefindSearchAnchor,
  PagefindModule,
}
