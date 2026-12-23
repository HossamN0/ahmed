// أشكال البيانات اللي الصفحات بتستخدمها (بتتبني من جداول Supabase في api/queries.ts)

export type ContentItem = {
  id: string;
  title: string;
  tags: string[];
  duration: string;
  thumbnail: string;
  to?: string;
};

export type Topic = {
  slug: string;
  title: string;
  image: string;
  layout: "items" | "stories" | "concepts" | "vocab" | null;
};

export type Lesson = {
  id: string;
  title: string;
  thumbnail: string;
  meta: string[];
  duration?: string;
  access?: "free" | "locked";
  stars?: number;
  thumbHasUi?: boolean;
  to?: string;
};

export type PathStep = {
  label: string;
  state: "done" | "current" | "locked" | "todo";
};
export type LearningPathData = {
  title: string;
  subtitle: string;
  steps: PathStep[];
  stars?: string;
  rewardImage: string;
};

export type CategorySummary = { slug: string; title: string; image: string };

export type Category = {
  slug: string;
  title: string;
  tagline?: { en: string };
  headline?: string;
  subtitle: string;
  decor: string[];
  topicShape: "pill" | "circle";
  topics: Topic[];
  lessons: Lesson[];
  lessonsLayout: "three" | "two";
  lessonsMore?: string; // لينك "عرض الكل"
  path?: LearningPathData;
};

export type Example = { word: string; emoji: string; count: number };

export type ListItem = {
  slug: string;
  char: string;
  name: string;
  say: string;
  example?: Example;
  examples: Example[];
  image?: string;
  featuredTitle: string;
  featuredDesc: string;
  lessonTitle: string;
  lessonSubtitle: string;
};

export type TopicList = {
  category: string;
  topic: string;
  title: string;
  subtitle: string;
  tagline?: { colored: string; rest: string };
  decor: string[];
  kind: "numbers" | "letters";
  lang: "ar-SA" | "en-US";
  dir: "rtl" | "ltr";
  items: ListItem[];
  meta: string;
  chooseTitle: string;
};

export type CountNoun = {
  one: string;
  two: string;
  many: string;
  emoji: string;
};

export type Story = {
  slug: string;
  title: string;
  subtitle?: string; // رضي الله عنه
  group?: string; // للفلتر المخصّص (الصحابة / الصحابيات)
  image: string;
  imageWide: string;
  coloringImage?: string;
  ages: [number, number];
  minutes: number;
  free: boolean;
  summary: string;
  value: string;
  question: { q: string; options: string[]; answer: number };
  activity: { title: string; lines: string[] };
  compact: boolean; // كارت طولي صغير من غير سن ودقائق (الفصول الأربعة)
};

export type StoryFilter = { id: string; label: string; icon: string };
export type StoryTopic = {
  category: string;
  topic: string;
  title: string;
  subtitle: string;
  decor: string[];
  searchPlaceholder: string;
  view: "grid" | "journey"; // journey = كروت على طريق مرقّم (السيرة والصحابة)
  filters: StoryFilter[] | null; // null = فلتر السن
  labels: StoryLabels;
  stories: Story[];
};

export type NavLinkItem = { to: string; label: string; icon?: string };

export type ShopKind =
  | "color"
  | "hat"
  | "glasses"
  | "pet"
  | "decor"
  | "background";
type RewardsText =
  | "room_title"
  | "room_subtitle"
  | "wallet"
  | "earn_cta"
  | "streak_title"
  | "streak_days"
  | "streak_zero"
  | "streak_today_done"
  | "streak_today_todo"
  | "streak_best"
  | "milestones_title"
  | "claim"
  | "claimed"
  | "locked"
  | "claim_done_title"
  | "claim_done_sub"
  | "shop_title"
  | "buy"
  | "free"
  | "wear"
  | "remove"
  | "put"
  | "take"
  | "using"
  | "not_enough"
  | "bought_title"
  | "bought_sub"
  | "chip_title"
  | "cert_title"
  | "cert_empty"
  | "cert_open"
  | "cert_heading"
  | "cert_given"
  | "cert_for_badge"
  | "cert_for_level"
  | "cert_line"
  | "cert_date"
  | "cert_sign"
  | "cert_name_label"
  | "cert_name_ph"
  | "cert_print"
  | "cert_tip"
  | "cert_back"
  | "cert_locked";

type SchoolText =
  | "note_title"
  | "note_body"
  | "home_title"
  | "home_subtitle"
  | "tile_classes"
  | "tile_students"
  | "tile_active"
  | "tile_stars"
  | "home_classes"
  | "home_top"
  | "home_asg"
  | "see_all"
  | "start_title"
  | "classes_title"
  | "classes_subtitle"
  | "add_class"
  | "edit_class"
  | "class_name"
  | "class_name_ph"
  | "class_age"
  | "class_age_ph"
  | "class_teacher"
  | "class_teacher_ph"
  | "class_icon"
  | "class_color"
  | "class_limit"
  | "no_classes"
  | "students_count"
  | "delete_class"
  | "delete_class_confirm"
  | "no_class"
  | "all_classes"
  | "view_students"
  | "students_title"
  | "students_subtitle"
  | "add_student"
  | "bulk_add"
  | "bulk_title"
  | "bulk_hint"
  | "bulk_age"
  | "bulk_save"
  | "bulk_done"
  | "search"
  | "students_limit"
  | "col_student"
  | "col_class"
  | "col_age"
  | "col_stars"
  | "col_week"
  | "col_last"
  | "col_status"
  | "col_accuracy"
  | "col_favorite"
  | "col_time"
  | "status_today"
  | "status_week"
  | "status_idle"
  | "never"
  | "report"
  | "play_as"
  | "edit"
  | "delete"
  | "move_to"
  | "no_students"
  | "back_students"
  | "asg_title"
  | "asg_subtitle"
  | "asg_new"
  | "asg_pick"
  | "asg_search"
  | "asg_class"
  | "asg_due"
  | "asg_note"
  | "asg_save"
  | "asg_empty"
  | "asg_done"
  | "asg_waiting"
  | "asg_finished"
  | "asg_delete"
  | "asg_due_label"
  | "asg_overdue"
  | "asg_open"
  | "asg_sent"
  | "asg_need_pick"
  | "rep_title"
  | "rep_subtitle"
  | "rep_completion"
  | "rep_accuracy"
  | "rep_active"
  | "rep_time"
  | "rep_weekly"
  | "rep_classes"
  | "rep_top"
  | "rep_kinds"
  | "rep_assignments"
  | "rep_students"
  | "rep_table"
  | "rep_chart"
  | "rep_export"
  | "rep_students_n"
  | "rep_none"
  | "rep_week_of"
  | "reg_type"
  | "reg_parent"
  | "reg_parent_hint"
  | "reg_nursery"
  | "reg_nursery_hint"
  | "reg_org"
  | "reg_org_ph"
  | "reg_admin"
  | "kids_all"
  | "kids_search";

export type SiteBlocks = {
  forgot: {
    page_title: string;
    page_subtitle: string;
    back_login: string;
    title: string;
    body: string;
    email_label: string;
    email_placeholder: string;
    send: string;
    remember: string;
    privacy_note: string;
    steps_title: string;
    steps: { title: string; body: string }[];
    no_mail_title: string;
    no_mail_body: string;
    security_title: string;
    security_points: string[];
    sent_title: string;
    sent_body: string;
    resend: string;
    no_account_title: string;
    no_account_body: string;
    no_account_cta: string;
  };
  settings: {
    title: string;
    subtitle: string;
    screen_title: string;
    limit_on: string;
    per_day: string;
    no_limit: string;
    min_label: string;
    max_label: string;
    bedtime_on: string;
    bedtime: string;
    wake_time: string;
    content_title: string;
    hide_games_school: string;
    sound_title: string;
    click_sounds: string;
    volume: string;
    weekly_report: string;
    renew_alert: string;
    time_alert: string;
    pin_title: string;
    pin_label: string;
    pin_set: string;
    pin_change: string;
    pin_remove: string;
    pin_for_parent: string;
    pin_for_payment: string;
    pin_old: string;
    pin_new: string;
    pin_confirm: string;
    pin_mismatch: string;
    pin_wrong: string;
    pin_locked: string;
    pin_saved: string;
    pin_enter: string;
    pin_forgot: string;
    password_label: string;
    save: string;
    cancel: string;
    saved: string;
    apply_note: string;
    guard_time_title: string;
    guard_time_body: string;
    guard_bed_title: string;
    guard_bed_body: string;
    guard_games_title: string;
    guard_games_body: string;
    guard_learn: string;
    guard_parent: string;
    guard_switch: string;
    warn_5: string;
  };
  parents: Record<
    | "kicker"
    | "title"
    | "subtitle"
    | "cta"
    | "cta_sub"
    | "cta2"
    | "why_title"
    | "learn_title"
    | "learn_sub"
    | "steps_title"
    | "parent_title"
    | "demo_label"
    | "demo_name"
    | "demo_today"
    | "demo_week"
    | "demo_fav"
    | "demo_fav_value"
    | "plans_title"
    | "plans_more"
    | "faq_title"
    | "final_title"
    | "final_body"
    | "share_title"
    | "share_text",
    string
  > & {
    trust: { icon: string; text: string }[];
    why: { icon: string; title: string; body: string }[];
    steps: { icon: string; title: string; body: string }[];
    parent_points: string[];
    faq: { q: string; a: string }[];
  };
  invite: Record<
    | "title"
    | "subtitle"
    | "how_title"
    | "your_link"
    | "your_code"
    | "copy"
    | "copied"
    | "share_wa"
    | "share_more"
    | "friends"
    | "days"
    | "left"
    | "max"
    | "disabled"
    | "invited_by"
    | "wa_text"
    | "landing_title"
    | "landing_body"
    | "landing_cta"
    | "landing_login"
    | "landing_more"
    | "landing_invalid"
    | "banner"
    | "toast_title"
    | "toast_body"
    | "confirm_note"
    | "nav",
    string
  > & { how: { icon: string; text: string }[] };
  seo: Record<
    | "site_name"
    | "short_name"
    | "title"
    | "suffix"
    | "description"
    | "share_title"
    | "share_description"
    | "image_alt",
    string
  > & {
    pages: Record<string, { title?: string; description?: string }>;
  };
  pwa: Record<
    | "install_title"
    | "install_body"
    | "install"
    | "later"
    | "ios_title"
    | "ok"
    | "menu"
    | "offline"
    | "online",
    string
  > & {
    ios_steps: string[];
  };
  share: Record<
    "wa" | "more" | "copied" | "cert" | "story" | "cartoon" | "song",
    string
  >;
  rewards: Record<RewardsText, string> & {
    kinds: Record<ShopKind, string>;
    kind_icons: Record<ShopKind, string>;
    errors: Record<string, string>;
  };
  school: Record<SchoolText, string> & {
    nav: NavLinkItem[];
    start_steps: string[];
    class_icons: string[];
    class_colors: string[];
    asg_kinds: Record<string, string>;
  };
  parent: {
    nav: NavLinkItem[];
    note_title: string;
    note_body: string;
    hello: string;
    home_subtitle: string;
    family_week: string;
    kids_title: string;
    kids_subtitle: string;
    reports_title: string;
    reports_subtitle: string;
    today: string;
    week: string;
    minutes: string;
    stars: string;
    last_seen: string;
    never: string;
    report_btn: string;
    play_as: string;
    edit: string;
    delete: string;
    delete_title: string;
    delete_body: string;
    delete_confirm: string;
    age: string;
    daily_limit: string;
    periods: { days: number; label: string }[];
    tile_time: string;
    tile_days: string;
    tile_stars: string;
    tile_lessons: string;
    daily_title: string;
    kinds_title: string;
    favorites_title: string;
    categories_title: string;
    stars_title: string;
    recent_title: string;
    empty: string;
    insight: string;
    opens: string;
    table_toggle: string;
    kinds: Record<string, string>;
    kind_icons: Record<string, string>;
  };
  kids: {
    title: string;
    subtitle: string;
    first_title: string;
    first_body: string;
    add: string;
    add_title: string;
    edit_title: string;
    name_label: string;
    age_label: string;
    avatar_label: string;
    color_label: string;
    save: string;
    cancel: string;
    limit_note: string;
    parent_link: string;
    stars: string;
    switch: string;
    avatars: string[];
    colors: string[];
  };
  nav: {
    header: NavLinkItem[];
    bottom: NavLinkItem[];
    register: string;
    back: string;
    account: string;
    logout: string;
  };
  home: {
    title: string;
    tagline: string;
    subtitle: string;
    search_placeholder: string;
    latest_title: string;
    quick_links: { to: string; label: string; icon: string }[];
  };
  learn: {
    title: string;
    tagline: string;
    subtitle: string;
    featured_title: string;
    featured_more?: string;
  };
  fun: {
    title: string;
    tagline: string;
    subtitle: string;
    featured_title: string;
    see_all: string;
  };
  subscribe: {
    plans: { title: string; subtitle: string };
    checkout: { title: string; subtitle: string };
    features: { label: string; icon: string }[];
    methods: { key: string; label: string; desc: string; icon: string }[];
    cta: string;
    cancel_note: string;
    secure_note: string;
    charge_note: string;
  };
  stars: {
    title: string;
    tagline: string;
    subtitle: string;
    total_label: string;
    stats: Record<"lessons" | "games" | "cartoons", string>;
    categories_title: string;
    badges_title: string;
    recent_title: string;
    next_level: string;
    max_level: string;
    empty: string;
    start_cta: string;
    guest_note: string;
    guest_cta: string;
  };
  activities: {
    title: string;
    tagline: string;
    subtitle: string;
    search_placeholder: string;
    quick_title: string;
    list_title: string;
    done_label: string;
    empty: string;
    quick: { to: string; label: string; icon: string }[];
  };
  account: {
    title: string;
    subtitle: string;
    guest_title: string;
    guest_body: string;
    profile_title: string;
    subscription_title: string;
    stars_title: string;
    password_title: string;
    danger_title: string;
    danger_body: string;
    confirm_word: string;
    status: Record<"trialing" | "active" | "canceled" | "expired", string>;
    no_subscription: string;
    subscribe_cta: string;
    logout: string;
  };
  search: {
    title: string;
    subtitle: string;
    placeholder: string;
    button: string;
    hint: string;
    empty: string;
    results: string;
    kinds: Record<SearchHit["kind"], string>;
    suggestions: string[];
  };
  worksheets: Record<
    | "title"
    | "subtitle"
    | "all"
    | "ages_label"
    | "ages"
    | "count"
    | "free"
    | "print"
    | "print_hint"
    | "name"
    | "date"
    | "locked_title"
    | "locked_cta"
    | "related"
    | "empty"
    | "back"
    | "tips_title"
    | "footer",
    string
  > & { categories: Record<string, string>; tips: string[] };
  support: Record<
    | "hub_title"
    | "hub_subtitle"
    | "faq_title"
    | "faq_search"
    | "faq_empty"
    | "channels_title"
    | "hours"
    | "form_title"
    | "form_name"
    | "form_email"
    | "form_topic"
    | "form_message"
    | "form_message_ph"
    | "form_send"
    | "form_sent_title"
    | "form_sent_body"
    | "form_another"
    | "mine_title"
    | "status_open"
    | "status_closed"
    | "reply",
    string
  > & {
    tabs: NavLinkItem[];
    faq: { q: string; a: string }[];
    channels: { icon: string; title: string; value: string; href: string }[];
    topics: string[];
  };
  legal: {
    updated_label: string;
    back: string;
    contact_title: string;
    contact_email: string | null;
  };
  auth: Record<
    "login" | "register" | "forgot" | "reset",
    { title: string; subtitle: string }
  > & {
    badges: { icon: string; label: string; color: string }[];
  };
};

export type Plan = {
  slug: string;
  title: string;
  fullTitle: string;
  price: number;
  currency: string;
  period: "month" | "year";
  periodLabel: string;
  icon: string;
  note: string | null;
  equivalent: string | null;
  badge: string | null;
  tagline: string | null;
  highlighted: boolean;
  trialDays: number;
};

export type FunSection = {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
  searchPlaceholder: string | null;
  promo: { title: string; subtitle: string } | null;
};
export type FunCategory = {
  slug: string;
  title: string;
  image?: string;
  icon: string | null;
};
export type FunItem = {
  id: string;
  section: string;
  slug: string;
  category: string;
  title: string;
  subtitle: string | null;
  artist: string | null;
  image: string;
  seconds: number;
  ageMin: number;
  ageMax: number;
  free: boolean;
  rating: number | null;
  badge: string | null;
};
export type FunHub = { sections: FunSection[]; featured: FunItem[] };
export type FunSectionData = {
  section: FunSection;
  categories: FunCategory[];
  items: FunItem[];
};
export type Lyric = { t: number; line: string };
export type FunEpisode = { number: number; title: string };
export type FunItemData = {
  item: FunItem;
  section: FunSection;
  episodes: FunEpisode[];
  related: FunItem[];
};

// ───────── أقسام الشرح (الرياضيات): كروت بصوت + دروس تفاعلية ─────────
export type Concept = {
  title: string;
  caption: string;
  image?: string;
  art?: string;
  say: string;
  size: "tile" | "panel";
};
export type TopicActivity = {
  id: number;
  slug: string;
  title: string;
  image?: string;
  art?: string;
  free: boolean;
};
export type ConceptTopic = {
  category: string;
  topic: string;
  title: string;
  subtitle: string;
  decor: string[];
  rewardImage: string;
  concepts: Concept[];
  activities: TopicActivity[];
};

// شكل السؤال جوّه الدرس (جاي من قاعدة البيانات)
export type QuizVisual =
  | { kind: "emoji"; text: string }
  | { kind: "shape"; shape: string }
  | { kind: "big"; text: string }
  | { kind: "clock"; h: number; m: number }
  | { kind: "ruler"; cm: number; item: string }
  | { kind: "money"; amounts: number[] };
export type QuizQuestion =
  | {
      type: "choice";
      prompt: string;
      say?: string;
      visual: QuizVisual;
      options: string[];
      answer: number;
    }
  | {
      type: "order";
      prompt: string;
      desc?: boolean;
      items: { label: string; value: number; size?: number }[];
    }
  | {
      type: "pay";
      prompt: string;
      item: string;
      price: number;
      coins: number[];
    };
export type QuizConfig =
  | { questions: QuizQuestion[] }
  | {
      gen: {
        kind: "add" | "sub" | "mixed";
        max: number;
        count: number;
        seconds?: number;
      };
    };

// كلام صفحات القصص — بيختلف من قسم للتاني (قصص / دروس علوم / تجارب)
export type StoryLabels = {
  value: string;
  question: string;
  activity: string;
  next: string;
  done: string;
  empty: string;
  showAll: string;
  solved: string;
  hideSearch?: boolean;
  stars?: { title: string; subtitle: string }; // شريط "نجومي" تحت الكروت
  notice?: { title: string; body: string; image?: string }; // تنبيه فوق الكروت (التجارب)
};

// ───────── أقسام الكلمات (الإنجليزي) ─────────
export type VocabWord = {
  slug: string;
  word: string;
  meaning: string;
  image?: string;
  emoji?: string;
  group?: string;
  say: string;
  color?: string;
  speaker?: "a" | "b";
};
export type VocabGroup = {
  id: string;
  label: string;
  en?: string;
  icon: string;
};
export type VocabPerson = { name: string; image: string };
export type VocabTopic = {
  category: string;
  topic: string;
  title: string;
  subtitle: string;
  decor: string[];
  en?: string; // العنوان بالإنجليزي تحت العنوان
  lang: "ar-SA" | "en-US"; // لغة النطق
  mode: "sections" | "chips" | "dialog";
  counter: string; // كلمات / حيوانات / جمل
  search?: string;
  progress?: string;
  groups: VocabGroup[];
  people?: { a: VocabPerson; b: VocabPerson };
  words: VocabWord[];
};

// كل الدروس التفاعلية (صفحة الأنشطة)
export type ActivityEntry = TopicActivity & {
  category: string;
  categoryTitle: string;
  topic: string;
  topicTitle: string;
};
export type LegalPage = {
  slug: "terms" | "privacy" | "refund";
  title: string;
  intro: string;
  updatedOn: string;
  sections: { title: string; body: string }[];
};
export type SearchHit = {
  kind:
    | "topic"
    | "story"
    | "activity"
    | "item"
    | "word"
    | "song"
    | "cartoon"
    | "game";
  title: string;
  subtitle: string;
  image?: string;
  emoji?: string;
  link: string;
  free: boolean | null;
};
