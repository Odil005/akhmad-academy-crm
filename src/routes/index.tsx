import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  Users,
  GraduationCap,
  Phone,
  ArrowRight,
  Mail,
  MapPin,
  Award,
  Menu,
  X,
  LogIn,
  Send,
  Instagram,
  Heart,
} from "lucide-react";
const logoAsset = { url: "/logo.png?v=akhmad-20261019", webp: "/logo-256.webp?v=akhmad-20261019" };
import heroClassroom from "@/assets/hero-classroom.webp";
import heroClassroom640 from "@/assets/hero-classroom-640.webp";
import { useEffect, useRef, useState } from "react";
import type { SiteTeacher } from "@/lib/site-teachers";
import { lazy, Suspense } from "react";
const ParentBotDemo = lazy(() => import("@/components/ParentBotDemo").then((m) => ({ default: m.ParentBotDemo })));
import introVideo from "@/assets/academy-intro.mp4.asset.json";
import { Smartphone, ScanFace, MessageCircle, Sparkles, Trophy, Languages, Calculator, FlaskConical, Atom, Leaf, Brain, BookText, Navigation } from "lucide-react";
import { hasLocation, osmEmbedUrl, directionsLinks, type SiteLocation } from "@/lib/site-location";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { submitPartnerLead } from "@/lib/partner-leads.functions";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { BackgroundAnimation } from "@/components/BackgroundAnimation";
import { getSiteTenant, type SiteTenant } from "@/lib/tenant.functions";


export const Route = createFileRoute("/")({
  loader: () => getSiteTenant().catch(() => null),
  head: ({ loaderData }) => loaderData ? ({ meta: [
    { title: `${loaderData.name} | O‘quv markazi` },
    { name: "apple-mobile-web-app-title", content: loaderData.name },
    { name: "author", content: loaderData.name },
    { name: "description", content: `${loaderData.name} o‘quv markazi — kabinetga kirish va aloqa.` },
    { property: "og:title", content: loaderData.name },
    { property: "og:description", content: `${loaderData.name} o‘quv markazi.` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    ...(loaderData.logo_url?.startsWith("https://") ? [
      { property: "og:image", content: loaderData.logo_url },
      { name: "twitter:image", content: loaderData.logo_url },
    ] : []),
  ], links: loaderData.logo_url ? [
    { rel: "icon", type: "image/png", href: loaderData.logo_url },
    { rel: "apple-touch-icon", href: loaderData.logo_url },
  ] : [] }) : ({ meta: [
    { title: "Akhmad Academy | O‘quv markazi" },
    { name: "description", content: "Akhmad Academy fanlari, o‘qituvchilari va o‘quv markazi bilan aloqa." },
    { property: "og:title", content: "Akhmad Academy" },
    { property: "og:description", content: "Akhmad Academy o‘quv markazi va fanlar." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { property: "og:image", content: "https://akhmadacademy.life/logo.png?v=akhmad-20261019" },
    { name: "twitter:image", content: "https://akhmadacademy.life/logo.png?v=akhmad-20261019" },
  ] }),
  component: Index,
});

const NAV_LINKS = [
  { href: "#home", label: "Bosh sahifa" },
  { href: "#courses", label: "Fanlar" },
  { href: "#teachers", label: "Ustozlar" },
  { href: "#features", label: "Afzalliklar" },
  { href: "#contact", label: "Aloqa" },
];

function Monogram({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <picture>
      <source srcSet={logoAsset.webp} type="image/webp" />
      <img
        src={logoAsset.url}
        alt="Akhmad Academy logo"
        className={`${className} rounded-full object-cover`}
        decoding="async"
        fetchPriority="high"
        width={48}
        height={48}
      />
    </picture>
  );
}


function Header() {
  const [open, setOpen] = useState(false);
  const handleNav = (href: string) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <header className="relative z-40">
      {/* Ticker strip */}
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-none items-center gap-3 px-4 py-2.5 md:px-8">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent">
            Akhmad Academy
          </span>
          <span className="hidden h-px flex-1 bg-accent/40 sm:block" />
          <ArrowRight className="hidden h-4 w-4 text-accent/70 sm:block" />
        </div>
      </div>

      {/* Nav */}
      <div className="bg-primary">
        <nav className="mx-auto flex max-w-none items-stretch justify-between px-4 md:px-8">
          <a href="#home" className="flex items-center gap-4 py-4">
            <Monogram className="h-11 w-11" />
            <span className="font-display text-base tracking-[0.28em] text-primary-foreground">
              AKHMAD ACADEMY
            </span>
          </a>

          <div className="hidden items-center gap-9 lg:flex">
            {NAV_LINKS.map((l) => (
              <button
                key={l.href}
                onClick={() => handleNav(l.href)}
                className="text-sm font-medium text-primary-foreground/85 transition-colors hover:text-accent"
              >
                {l.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/donate"
              className="hidden items-center gap-2 px-4 text-sm font-semibold text-accent transition-opacity hover:opacity-80 lg:inline-flex"
            >
              <Heart className="h-4 w-4" /> Donat
            </Link>
            <Link
              to="/auth"
              className="hidden items-center gap-2 px-5 text-sm font-semibold text-primary-foreground/85 transition-colors hover:text-accent lg:inline-flex"
            >
              <LogIn className="h-4 w-4" /> Kabinet
            </Link>

            <button
              onClick={() => handleNav("#contact")}
              className="hidden items-center gap-3 self-stretch bg-accent px-8 text-sm font-semibold text-primary transition-opacity hover:opacity-90 lg:inline-flex"
            >
              Qabulga yozilish <ArrowRight className="h-4 w-4" />
            </button>
            <button
              className="my-3 rounded-lg border border-primary-foreground/25 p-2 text-primary-foreground lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="border-t border-primary-foreground/10 px-4 pb-4 lg:hidden">
            <div className="flex flex-col gap-1 pt-3">
              {NAV_LINKS.map((l) => (
                <button
                  key={l.href}
                  onClick={() => handleNav(l.href)}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-primary-foreground/90 hover:bg-primary-foreground/10"
                >
                  {l.label}
                </button>
              ))}
              <Link
                to="/donate"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-accent/60 px-4 py-2 text-sm font-semibold text-accent"
              >
                <Heart className="h-4 w-4" /> Donat qilish
              </Link>
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary-foreground/30 px-4 py-2 text-sm font-semibold text-primary-foreground"
              >
                <LogIn className="h-4 w-4" /> Kabinet
              </Link>

              <button
                onClick={() => handleNav("#contact")}
                className="mt-2 rounded-lg bg-accent px-4 py-2 text-center text-sm font-semibold text-primary"
              >
                Qabulga yozilish
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}


const DEFAULT_STATS = {
  students: "1200+",
  courses: "50+",
  teachers: "35+",
  satisfaction: "98%",
};

/** Shared, cached landing-page queries — deduplicated across components. */
function useSetting<T>(key: string, fallback: T) {
  const { data } = useQuery({
    queryKey: ["public-setting", key],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("settings").select("value").eq("key", key).maybeSingle();
      return (data?.value ?? null) as T | null;
    },
  });
  return data ? { ...fallback, ...(data as object) } : fallback;
}

function useHomepageCourses() {
  const { data } = useQuery({
    queryKey: ["public-homepage-courses"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("homepage_courses")
        .select("id, title, description, level")
        .eq("is_visible", true)
        .order("sort_order");
      return (data ?? []) as HomepageCourse[];
    },
  });
  return data && data.length > 0 ? data : DEFAULT_COURSES;
}

function useHomepageStats() {
  const base = useSetting("homepage_stats", DEFAULT_STATS);
  const { data: live } = useQuery({
    queryKey: ["public-live-stats"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data } = await supabase.from("site_public_stats").select("students, teachers, groups").maybeSingle();
      return data as { students: number; teachers: number; groups: number } | null;
    },
  });
  const values = live
    ? { ...base, students: `${live.students}+`, teachers: `${live.teachers}+`, courses: `${live.groups}+` }
    : base;
  return [
    { icon: Users, value: values.students, label: "O'quvchilar" },
    { icon: BookOpen, value: values.courses, label: "Guruhlar" },
    { icon: GraduationCap, value: values.teachers, label: "O'qituvchilar" },
    { icon: Award, value: values.satisfaction, label: "Mamnun o'quvchilar" },
  ];
}

function Hero() {
  const stats = useHomepageStats();
  return (
    <section id="home" className="relative bg-primary">
      <div className="w-full">
        <div className="relative grid min-h-[calc(100vh-7.5rem)] gap-0 overflow-hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* Left panel */}
          <div className="relative z-10 bg-background px-6 py-16 md:flex md:items-center md:px-16 lg:px-24 md:py-28">
            <div className="flex gap-6 md:gap-10">
              <div className="hidden flex-col items-center gap-4 pt-4 md:flex">
                <span className="h-16 w-px bg-accent" />
                {["01", "02", "03", "04"].map((n, i) => (
                  <span
                    key={n}
                    className={`text-[11px] tracking-[0.25em] ${i === 0 ? "text-accent" : "text-muted-foreground/50"}`}
                  >
                    {n}
                  </span>
                ))}
              </div>

              <div className="min-w-0 max-w-2xl">
                <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent">
                  Akhmad Academy
                </span>
                <h1
                  className="mt-5 pb-2 font-display font-bold tracking-tight text-primary"
                  style={{
                    fontSize: "clamp(2.5rem, 6.2vw, 5rem)",
                    lineHeight: 1.14,
                    textWrap: "balance",
                  }}
                >
                  Kelajak bilim bilan <span className="text-accent">boshlanadi</span>
                </h1>
                <p className="mt-6 max-w-lg text-lg font-semibold leading-relaxed text-foreground/80 md:text-xl">
                  Til, aniq va tabiiy fanlar — tajribali ustozlar, kichik guruhlar va har oy
                  natija nazorati bilan.
                </p>
                <div className="mt-8 h-px w-40 bg-accent" />
                <a
                  href="#courses"
                  className="mt-9 inline-flex items-center gap-5 border border-primary/40 px-8 py-4 text-base font-bold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  Akademiyani ko'rish <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>



          {/* Right image */}
          <div className="relative min-h-[280px] overflow-hidden md:min-h-[420px]">
            <img
              src={heroClassroom}
              srcSet={`${heroClassroom640} 640w, ${heroClassroom} 1280w`}
              sizes="(max-width: 768px) 100vw, 50vw"
              alt="Akhmad Academy o'quvchilari darsda"
              className="hero-kenburns absolute inset-0 h-full w-full object-cover"
              width={1280}
              height={1024}
              fetchPriority="high"
              decoding="async"
            />

            <div className="absolute inset-0 bg-linear-to-t from-primary/80 via-primary/10 to-transparent" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,color-mix(in_oklab,var(--accent)_30%,transparent),transparent_55%)]" />
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
              <div className="hero-light-sweep absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-primary-foreground/20 to-transparent" />
            </div>
            <div className="pointer-events-none absolute inset-5 rounded-3xl border border-accent/40 md:inset-8" aria-hidden />
            <div className="absolute left-6 top-6 flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary/40 px-4 py-2 text-xs font-semibold text-primary-foreground backdrop-blur-md md:left-auto md:right-24 md:top-10">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-accent" /></span>
              Qabul davom etmoqda
            </div>
            <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-3 md:bottom-10 md:left-24 md:right-24">
              <div className="hero-float-card rounded-2xl border border-primary-foreground/20 bg-primary/45 p-4 text-primary-foreground shadow-lg backdrop-blur-md">
                <div className="font-display text-2xl font-extrabold text-accent">12–15</div>
                <div className="text-xs font-medium opacity-90">kishilik kichik guruhlar</div>
              </div>
              <div className="hero-float-card-delay rounded-2xl border border-primary-foreground/20 bg-primary/45 p-4 text-primary-foreground shadow-lg backdrop-blur-md">
                <div className="font-display text-2xl font-extrabold text-accent">11 fan</div>
                <div className="text-xs font-medium opacity-90">tillar va aniq fanlar</div>
              </div>
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 -left-px hidden w-40 bg-linear-to-r from-background via-background/60 to-transparent md:block"
              aria-hidden
            />
          </div>
        </div>
      </div>

      {/* Stats strip */}
      <div className="border-t border-accent/20">
        <div className="mx-auto grid max-w-none grid-cols-2 gap-y-6 px-4 py-7 md:grid-cols-4 md:px-8">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex items-center justify-center gap-3 ${i > 0 ? "md:border-l md:border-accent/25" : ""}`}
            >
              <s.icon className="h-6 w-6 text-accent" />
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-primary-foreground md:text-4xl">
                  {s.value}
                </span>
                <span className="text-base font-semibold text-primary-foreground/85">{s.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type HomepageCourse = { id: string; title: string; description: string; level: string };

const DEFAULT_COURSES: HomepageCourse[] = [
  { id: "en", title: "Ingliz tili", description: "Boshlang'ichdan IELTS va CEFRgacha", level: "A1 – C1" },
  { id: "ru", title: "Rus tili", description: "So'zlashuv, grammatika va yozma nutq", level: "A1 – B2" },
  { id: "ko", title: "Koreys tili", description: "TOPIK imtihoniga tayyorgarlik", level: "TOPIK I – II" },
  { id: "tr", title: "Turk tili", description: "So'zlashuv va TÖMER yo'nalishi", level: "A1 – B2" },
  { id: "de", title: "Nemis tili", description: "Start Deutsch va Goethe imtihonlari", level: "A1 – B2" },
  { id: "math", title: "Matematika", description: "Maktab dasturi, DTM va olimpiada", level: "5–11-sinf" },
  { id: "chem", title: "Kimyo", description: "Nazariya, masalalar va DTM testlari", level: "7–11-sinf" },
  { id: "phys", title: "Fizika", description: "Mexanika, elektr va DTM masalalari", level: "7–11-sinf" },
  { id: "bio", title: "Biologiya", description: "Tibbiyotga kirish uchun chuqur kurs", level: "7–11-sinf" },
  { id: "mental", title: "Mental arifmetika", description: "Tez hisoblash va diqqatni rivojlantirish", level: "5–12 yosh" },
  { id: "ona", title: "Ona tili va adabiyot", description: "Savodxonlik, imlo va adabiyot", level: "DTM" },
];

function courseIcon(title: string) {
  const t = title.toLowerCase();
  if (/matem|arifm/.test(t)) return t.includes("mental") ? Brain : Calculator;
  if (t.includes("kimyo")) return FlaskConical;
  if (t.includes("fizika")) return Atom;
  if (/biolog|bialog/.test(t)) return Leaf;
  if (/ona tili|adabiyot/.test(t)) return BookText;
  if (/tili/.test(t)) return Languages;
  return BookOpen;
}

function IntroVideo() {
  return (
    <section aria-label="Akhmad Academy video" className="bg-primary pb-16">
      <div className="w-full px-4 md:px-8">
        <video src={introVideo.url} autoPlay muted loop playsInline preload="metadata" className="aspect-video w-full rounded-3xl object-cover shadow-2xl" />
      </div>
    </section>
  );
}

function Courses() {
  const courses = useHomepageCourses();
  return (
    <section id="courses" className="border-t border-border/60 bg-background py-24 cv-auto">
      <div className="mx-auto max-w-[1600px] px-4 md:px-10 lg:px-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent">Kurslar</span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl md:text-6xl">Bizning fanlarimiz</h2>
          <div className="mx-auto mt-5 h-px w-24 bg-accent" />
          <p className="mt-5 text-base font-medium text-foreground/70 md:text-lg">
            Har bir fan bo'yicha daraja aniqlanadi, guruh tanlanadi va har oy natija ota-onaga yuboriladi.
          </p>
        </div>
        <div className="course-track mt-10 overflow-hidden md:mt-14">
          <div className="course-marquee flex w-max gap-4 py-4 sm:gap-6">
            {[...courses, ...courses].map((c, i) => {
              const Icon = courseIcon(c.title);
              const n = i % courses.length;
              return (
                <a
                  key={`${c.id}-${i}`}
                  href="#contact"
                  aria-hidden={i >= courses.length || undefined}
                  tabIndex={i >= courses.length ? -1 : undefined}
                  className={`${courseTheme(c.title)} group relative flex w-60 shrink-0 flex-col overflow-hidden rounded-3xl border border-primary-foreground/10 p-6 text-primary-foreground shadow-lg transition-all duration-300 sm:w-72 hover:-translate-y-2 hover:border-accent hover:shadow-2xl hover:shadow-accent/20`}
                >
                  <Icon aria-hidden className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 text-primary-foreground/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6" />
                  <span className="absolute right-5 top-4 font-display text-3xl font-bold text-accent/70">{String(n + 1).padStart(2, "0")}</span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10 text-accent backdrop-blur-sm transition-colors group-hover:bg-accent group-hover:text-primary">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="relative mt-6 font-display text-2xl font-bold leading-tight">{c.title}</h3>
                  <p className="relative mt-2 min-h-10 flex-1 text-sm font-medium text-primary-foreground/75">{c.description}</p>
                  <div className="relative mt-6 flex items-center justify-between border-t border-primary-foreground/15 pt-4">
                    {c.level ? <span className="text-xs font-bold uppercase tracking-wider text-accent">{c.level}</span> : <span />}
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/70 text-accent transition-colors group-hover:bg-accent group-hover:text-primary">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function courseTheme(title: string) {
  const t = title.toLowerCase();
  if (t.includes("mental")) return "subj-mental";
  if (t.includes("matem")) return "subj-math";
  if (t.includes("kimyo")) return "subj-chem";
  if (t.includes("fizika")) return "subj-phys";
  if (/biolog|bialog/.test(t)) return "subj-bio";
  if (/ona tili|adabiyot/.test(t)) return "subj-ona";
  if (t.includes("ingliz")) return "subj-en";
  if (t.includes("rus")) return "subj-ru";
  if (t.includes("koreys")) return "subj-ko";
  if (t.includes("turk")) return "subj-tr";
  if (t.includes("nemis")) return "subj-de";
  return "subj-other";
}

type SiteBranch = { name: string; address: string; phone: string; map: string };
const DEFAULT_BRANCHES: SiteBranch[] = [{ name: "Kakaydi filiali", address: "Manzil tez orada", phone: "", map: "" }];

function Branches() {
  const { items } = useSetting<{ items: SiteBranch[] }>("site_branches", { items: DEFAULT_BRANCHES });
  if (!items.length) return null;
  return (
    <div className="mt-8">
      <h3 className="font-display text-2xl font-bold text-primary">Filiallarimiz</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {items.map((b) => (
          <div key={b.name} className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-accent">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent"><MapPin className="h-4 w-4" /></span>
              <div className="min-w-0">
                <div className="font-bold text-primary">{b.name}</div>
                <div className="text-sm text-foreground/70">{b.address}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {b.phone ? (
                <a href={`tel:${b.phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground"><Phone className="h-3.5 w-3.5" /> {b.phone}</a>
              ) : null}
              {b.map ? (
                <a href={b.map} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"><Navigation className="h-3.5 w-3.5" /> Xaritada ochish</a>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LocationMap() {
  const loc = useSetting<SiteLocation>("site_location", {});
  if (!hasLocation(loc)) return null;
  const links = directionsLinks(loc.lat, loc.lng);
  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
      <iframe title="Akhmad Academy joylashuvi" src={osmEmbedUrl(loc.lat, loc.lng)} className="h-64 w-full" loading="lazy" />
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <span className="text-sm text-muted-foreground">{loc.label || "Markaz joylashuvi"}</span>
        <div className="flex gap-2">
          <a href={links.google} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground">
            <Navigation className="h-3.5 w-3.5" /> Google Maps
          </a>
          <a href={links.yandex} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground">
            <Navigation className="h-3.5 w-3.5" /> Yandex
          </a>
        </div>
      </div>
    </div>
  );
}

const LEVEL_LABEL: Record<string, string> = {
  junior: "Boshlang'ich malaka",
  middle: "O'rta malaka",
  senior: "Yuqori malaka",
  lead: "Bosh ustoz",
};

/** CRMdagi haqiqiy o'qituvchilar — direktor «Saytdagi ustozlar»ni o'zi to'ldirmaganida ishlatiladi. */
function useAutoTeachers() {
  const { data } = useQuery({
    queryKey: ["public-site-teachers"],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const { data } = await supabase
        .from("site_teacher_public")
        .select("id, name, subject, level, student_count, photo_url")
        .order("student_count", { ascending: false })
        .limit(10);
      return (data ?? []) as {
        id: string;
        name: string;
        subject: string;
        level: string;
        student_count: number;
        photo_url: string | null;
      }[];
    },
  });
  return (data ?? []).map((t) => ({
    id: t.id,
    name: t.name,
    subject: t.subject,
    qualification: LEVEL_LABEL[t.level] ?? "",
    experience: "",
    students: t.student_count ? String(t.student_count) : "",
    photo_url: t.photo_url ?? "",
  })) as SiteTeacher[];
}

function Teachers() {
  const { items } = useSetting<{ items: SiteTeacher[] }>("site_teachers", { items: [] });
  const auto = useAutoTeachers();
  const shown = items.length ? items : auto;
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState({ index: 1, ratio: 0 });
  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const ratio = max > 0 ? el.scrollLeft / max : 1;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 20 : el.clientWidth;
    setProgress({ index: Math.min(shown.length, Math.round(el.scrollLeft / step) + 1), ratio });
  };
  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: dir * (card ? card.offsetWidth + 20 : el.clientWidth * 0.8), behavior: "smooth" });
  };
  if (!shown.length) return null;
  return (
    <section id="teachers" className="relative overflow-hidden border-t border-border/60 bg-primary py-24 text-primary-foreground cv-auto">
      <div aria-hidden className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="relative mx-auto max-w-[1600px] px-4 md:px-10 lg:px-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent">Jamoa</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl md:text-6xl">Ustozlarimiz</h2>
            <p className="mt-4 text-base font-medium text-primary-foreground/70 md:text-lg">Sertifikatli va tajribali mutaxassislar — har bir fan bo'yicha.</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-display text-sm font-bold tabular-nums text-primary-foreground/80">
              <span className="text-2xl text-accent">{String(progress.index).padStart(2, "0")}</span> / {String(shown.length).padStart(2, "0")}
            </span>
            <button type="button" aria-label="Oldingi ustoz" onClick={() => scrollBy(-1)} className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/60 text-accent transition-colors hover:bg-accent hover:text-primary">
              <ArrowRight className="h-5 w-5 rotate-180" />
            </button>
            <button type="button" aria-label="Keyingi ustoz" onClick={() => scrollBy(1)} className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary transition-transform hover:scale-105">
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] md:mt-14 [&::-webkit-scrollbar]:hidden"
        >
          {shown.map((t) => {
            const Icon = courseIcon(t.subject || "");
            const badge = t.qualification || (t.students ? `${t.students} o'quvchi` : "");
            return (
              <article key={t.id} className={`${courseTheme(t.subject || "")} group relative aspect-[3/4] w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl border border-primary-foreground/10 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:border-accent sm:w-[46%] lg:w-[31%] xl:w-[23.5%]`}>
                <Icon aria-hidden className="pointer-events-none absolute -right-8 top-10 h-48 w-48 text-primary-foreground/10 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110" />
                {t.photo_url ? (
                  <img src={t.photo_url} alt={t.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <div className="absolute inset-x-0 top-[18%] mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2 border-accent/80 bg-primary-foreground/10 font-display text-4xl font-bold text-accent shadow-2xl backdrop-blur-sm sm:h-32 sm:w-32">
                    {t.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}
                  </div>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-primary via-primary/50 to-transparent" />
                {badge ? (
                  <span className="absolute left-4 top-4 rounded-full border border-accent/70 bg-primary/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent backdrop-blur-md">{badge}</span>
                ) : null}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent">
                    <Icon className="h-3.5 w-3.5" /> {t.subject}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold leading-tight sm:text-2xl">{t.name}</h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-primary-foreground/75">
                    {t.experience ? <span>Tajriba: {t.experience}</span> : null}
                    {t.students && t.qualification ? <span>O'quvchilar: {t.students}</span> : null}
                  </div>
                  <a href="#contact" className="mt-4 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-bold text-primary transition-transform hover:scale-105">
                    Darsga yozilish <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-6 h-0.5 w-full overflow-hidden rounded-full bg-primary-foreground/15">
          <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${Math.max(8, progress.ratio * 100)}%` }} />
        </div>
      </div>
    </section>
  );
}

function Stat({ k, v, hl }: { k: string; v: string; hl?: boolean }) {
  if (!v) return null;
  return (
    <div>
      <div className="w-fit rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider">{k}</div>
      <div className={`mt-1 font-semibold ${hl ? "w-fit rounded bg-accent px-1.5 text-primary" : ""}`}>{v}</div>
    </div>
  );
}

function Advantages() {
  return (
    <section id="features" className="border-t border-border/60 bg-background py-24 cv-auto">
      <div className="mx-auto max-w-[1600px] px-4 md:px-10 lg:px-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-accent">Afzalliklar</span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-primary sm:text-4xl md:text-6xl">Nima uchun Akhmad Academy?</h2>
          <div className="mx-auto mt-5 h-px w-24 bg-accent" />
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 md:mt-14 lg:grid-cols-3">
          <Bento n="01" stat="12–15 kishilik guruh" icon={Users} title="Tajribali ustozlar" text="Har bir fan bo'yicha sertifikatli mutaxassislar va kichik guruhlar (12–15 kishi)." />
          <div className="flex flex-col justify-between rounded-3xl bg-primary p-6 shadow-xl sm:col-span-2 sm:p-8 lg:col-span-1 lg:row-span-2 text-primary-foreground">
            <div>
              <Smartphone className="h-10 w-10 text-accent" />
              <h3 className="mt-6 font-display text-2xl font-bold sm:text-3xl">Ota-onalar uchun ilova va Telegram bot</h3>
              <p className="mt-4 font-medium text-primary-foreground/85">Davomat, baholar, to'lovlar va har oylik natija — farzandingiz haqidagi hamma ma'lumot telefoningizda, real vaqtda.</p>
            </div>
            <div className="mt-8"><Suspense fallback={<div className="h-[420px]" />}><ParentBotDemo inline /></Suspense></div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/ota-ona" className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 px-6 py-3 text-sm font-semibold text-primary-foreground">Ota-ona kabineti <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <Bento n="02" stat="1 soniyada tanish" icon={ScanFace} title="Face ID davomat" text="O'quvchi markazga kelganda yuzidan tanib olinadi, ota-onaga darhol xabar boradi." />
          <Bento n="03" stat="IELTS · TOPIK · DTM" icon={Trophy} title="Imtihonlarga tayyorlov" text="IELTS, TOPIK, CEFR, DTM va olimpiadalar uchun maxsus dasturlar va mock imtihonlar." />
          <Bento n="04" stat="24/7 mashq" icon={Sparkles} title="AI yordamchi va bilim o'yinlari" text="Darsdan tashqari mashqlar, testlar va o'yinlar orqali mustahkamlash." />
        </div>
        <div className="mt-5 flex flex-col items-start justify-between gap-6 rounded-3xl bg-accent p-6 sm:p-8 text-primary md:flex-row md:items-center">
          <div>
            <h3 className="font-display text-2xl font-bold md:text-3xl">O'quvchilar uchun tadbirlar</h3>
            <ul className="mt-3 space-y-1.5 text-sm font-semibold">
              <li className="flex gap-2"><Sparkles className="h-4 w-4 flex-none" /> Haftalik speaking klublari va bepul sinov imtihonlari</li>
              <li className="flex gap-2"><MessageCircle className="h-4 w-4 flex-none" /> Muvaffaqiyatli bitiruvchilar va mutaxassislar bilan uchrashuvlar</li>
            </ul>
          </div>
          <a href="#contact" className="inline-flex items-center gap-2 rounded-full bg-background px-6 py-3 text-sm font-semibold text-primary">Batafsil <ArrowRight className="h-4 w-4" /></a>
        </div>
      </div>
    </section>
  );
}

function Bento({ icon: Icon, title, text, n, stat }: { icon: typeof Users; title: string; text: string; n: string; stat: string }) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-accent hover:shadow-2xl hover:shadow-accent/15 sm:p-8">
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/0 blur-3xl transition-colors duration-500 group-hover:bg-accent/25" />
      <Icon aria-hidden className="pointer-events-none absolute -bottom-8 -right-8 h-40 w-40 text-primary/[0.05] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
      <div className="relative flex items-start justify-between">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/30 transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-110"><Icon className="h-7 w-7 text-accent" /></span>
        <span className="font-display text-4xl font-bold text-primary/10 transition-colors group-hover:text-accent">{n}</span>
      </div>
      <h3 className="relative mt-6 font-display text-xl font-bold text-primary sm:text-2xl">{title}</h3>
      <p className="relative mt-3 flex-1 text-sm font-medium leading-relaxed text-foreground/70 sm:text-base">{text}</p>
      <div className="relative mt-6 flex items-center justify-between border-t border-border pt-4">
        <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">{stat}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-primary transition-all group-hover:border-accent group-hover:bg-accent"><ArrowRight className="h-4 w-4" /></span>
      </div>
    </div>
  );
}

function FloatingDock() {
  const info = useSetting("contact_info", { phone: "", telegram: "", instagram: "" } as { phone: string; telegram: string; instagram: string });
  const items = [
    { href: "#contact", label: "Qabulga yozilish", icon: ArrowRight, hl: true },
    info.phone ? { href: `tel:${info.phone.replace(/\s+/g, "")}`, label: "Qo'ng'iroq", icon: Phone } : null,
    { href: info.telegram || "https://t.me/AkhmadAcademylifebot", label: "Telegram", icon: Send, ext: true },
    info.instagram ? { href: info.instagram, label: "Instagram", icon: Instagram, ext: true } : null,
  ].filter(Boolean) as { href: string; label: string; icon: typeof Send; hl?: boolean; ext?: boolean }[];
  return (
    <nav aria-label="Tezkor aloqa" className="fixed bottom-4 right-3 z-40 flex flex-col gap-2 md:bottom-auto md:right-4 md:top-1/2 md:-translate-y-1/2">
      {items.map((it) => (
        <a key={it.label} href={it.href} {...(it.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={`group flex items-center justify-end gap-2 rounded-full border shadow-xl backdrop-blur-md transition-all ${it.hl ? "border-accent bg-accent text-primary" : "border-primary-foreground/20 bg-primary/90 text-primary-foreground"}`}>
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-bold transition-all duration-300 group-hover:max-w-[10rem] group-hover:pl-4">{it.label}</span>
          <span className="flex h-12 w-12 items-center justify-center"><it.icon className="h-5 w-5" /></span>
        </a>
      ))}
    </nav>
  );
}

function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const courseList = useHomepageCourses();
  const [form, setForm] = useState({ name: "", phone: "", course: "" });
  const selectedCourse = form.course || courseList[0].title;
  const info = useSetting("contact_info", {
    address: "Toshkent shahri, Chilonzor tumani",
    phone: "+998 90 123 45 67",
    email: "info@akhmadacademy.uz",
    telegram: "",
    instagram: "",
  });
  return (
    <section id="contact" className="border-t border-border/60 bg-background/70 py-20 cv-auto">
      <div className="mx-auto max-w-[1600px] px-4 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <span className="text-sm font-semibold uppercase tracking-widest text-primary">
              Aloqa
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">
              Biz bilan bog'laning
            </h2>
            <p className="mt-3 text-muted-foreground">
              Bepul maslahat va sinov darsi uchun ma'lumotlaringizni qoldiring —
              tez orada siz bilan bog'lanamiz.
            </p>
            <div className="mt-8 grid gap-3 text-base font-semibold sm:grid-cols-2">
              {info.phone && (
                <a href={`tel:${info.phone.replace(/\s+/g, "")}`} className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-3 text-foreground/90 shadow-sm hover:border-accent hover:text-primary">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent">
                    <Phone className="h-4 w-4" />
                  </span>
                  {info.phone}
                </a>
              )}
              {info.email && (
                <a href={`mailto:${info.email}`} className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-3 text-foreground/90 shadow-sm hover:border-accent hover:text-primary">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent">
                    <Mail className="h-4 w-4" />
                  </span>
                  {info.email}
                </a>
              )}
              {info.address && (
                <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-3 text-foreground/90 shadow-sm">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent">
                    <MapPin className="h-4 w-4" />
                  </span>
                  {info.address}
                </div>
              )}
              {info.telegram && (
                <a href={info.telegram} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-3 text-foreground/90 shadow-sm hover:border-accent hover:text-primary">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent">
                    <Send className="h-4 w-4" />
                  </span>
                  Telegram kanal
                </a>
              )}
              {info.instagram && (
                <a href={info.instagram} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-3 text-foreground/90 shadow-sm hover:border-accent hover:text-primary">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-accent">
                    <Instagram className="h-4 w-4" />
                  </span>
                  Instagram
                </a>
              )}
            </div>
            <LocationMap />
            <Branches />
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSubmitting(true); setErrMsg(null);
              const { error } = await supabase.from("leads").insert({
                name: form.name.trim(),
                phone: form.phone.trim(),
                course: selectedCourse,
                source: "website",
              });
              setSubmitting(false);
              if (error) { setErrMsg(error.message); return; }
              setSubmitted(true);
              setForm({ name: "", phone: "", course: "" });
              setTimeout(() => setSubmitted(false), 5000);
            }}
            className="rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-6 md:p-10"
          >
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Ism
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                  placeholder="Ismingiz"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Telefon raqam
                </label>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                  placeholder="+998 __ ___ __ __"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Qiziqtirgan fan
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                >
                  {courseList.map((c) => (
                    <option key={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.01]"
              >
                Yuborish <ArrowRight className="h-4 w-4" />
              </button>
              {submitted && (
                <p className="rounded-lg border border-primary/40 bg-primary/10 p-3 text-center text-sm text-primary">
                  Rahmat! Tez orada siz bilan bog'lanamiz.
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background/80 py-10">
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 px-4 md:flex-row md:px-8">
        <div className="flex items-center gap-3">
          <Monogram className="h-10 w-10" />
          <span className="font-display text-sm tracking-[0.25em] text-primary">AKHMAD ACADEMY</span>
        </div>
        <div className="flex flex-col items-center gap-2 md:flex-row md:gap-6">
          <Link
            to="/donate"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-opacity hover:opacity-80"
          >
            <Heart className="h-3.5 w-3.5" /> Donat qilish
          </Link>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Akhmad Academy. Barcha huquqlar himoyalangan.
          </p>
        </div>
      </div>
    </footer>
  );
}

const PARTNER_COURSES = [
  { title: "Kids English", text: "Boshlang‘ich yoshdagilar uchun o‘yin va qo‘shiqlar bilan ingliz tili.", tag: "6–10 yosh" },
  { title: "General English", text: "Grammatika, so‘z boyligi va jonli so‘zlashuv — noldan yuqori darajagacha.", tag: "Beginner → Advanced" },
  { title: "CEFR tayyorlov", text: "Milliy sertifikat imtihoniga bosqichma-bosqich, sinov testlari bilan.", tag: "B1 · B2 · C1" },
  { title: "IELTS", text: "Reading, Listening, Writing va Speaking bo‘yicha intensiv tayyorgarlik.", tag: "Band 6.0+" },
];
const PARTNER_PERKS = [
  { icon: Award, title: "Tajribali ustozlar", text: "Har bir guruhga natijaga javob beradigan malakali o‘qituvchi." },
  { icon: Users, title: "Kichik guruhlar", text: "Har bir o‘quvchiga e’tibor yetadigan ixcham guruhlar." },
  { icon: Send, title: "Ota-onalar uchun Telegram", text: "Davomat, baho va to‘lovlar haqida xabarlar Telegramga keladi." },
  { icon: BookOpen, title: "Muntazam nazorat", text: "Oylik testlar va rivojlanish hisobotlari." },
];

function PartnerLeadForm() {
  const submit = useServerFn(submitPartnerLead);
  const [form, setForm] = useState({ name: "", phone: "", course: "", note: "" });
  const mutation = useMutation({ mutationFn: (data: typeof form) => submit({ data }) });
  if (mutation.isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--pl-blue)]/10 text-[var(--pl-blue)]"><Send className="h-6 w-6" /></span>
        <h3 className="text-xl font-extrabold">Arizangiz qabul qilindi!</h3>
        <p className="text-sm text-muted-foreground">Tez orada administrator siz bilan bog‘lanadi.</p>
        <button type="button" onClick={() => { mutation.reset(); setForm({ name: "", phone: "", course: "", note: "" }); }} className="mt-2 text-sm font-semibold text-[var(--pl-blue)]">Yana ariza qoldirish</button>
      </div>
    );
  }
  const field = "w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-hidden focus:border-[var(--pl-blue)] focus:ring-2 focus:ring-[var(--pl-blue)]/20";
  return (
    <form
      className="space-y-4 p-8 md:p-12"
      onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }}
    >
      <label className="block text-sm font-semibold">Ism-familiya
        <input required minLength={2} maxLength={100} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${field} mt-1.5`} placeholder="Familiya Ism" />
      </label>
      <label className="block text-sm font-semibold">Telefon raqami
        <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={`${field} mt-1.5`} placeholder="+998 90 123 45 67" />
      </label>
      <label className="block text-sm font-semibold">Kurs
        <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} className={`${field} mt-1.5`}>
          <option value="">Tanlang</option>
          {PARTNER_COURSES.map((c) => <option key={c.title} value={c.title}>{c.title}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold">Izoh (ixtiyoriy)
        <textarea maxLength={500} rows={3} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={`${field} mt-1.5 resize-none`} placeholder="Yoshi, darajasi yoki qulay vaqt" />
      </label>
      {mutation.isError && <p className="text-sm text-destructive">{mutation.error instanceof Error ? mutation.error.message : "Xatolik yuz berdi"}</p>}
      <button type="submit" disabled={mutation.isPending} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--pl-blue)] px-6 py-3.5 text-sm font-bold text-[var(--pl-paper)] hover:opacity-90 disabled:opacity-60">
        {mutation.isPending ? "Yuborilmoqda…" : <>Ariza yuborish <ArrowRight className="h-4 w-4" /></>}
      </button>
    </form>
  );
}

function TenantHome({ tenant }: { tenant: SiteTenant }) {
  const initials = tenant.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const [logoBroken, setLogoBroken] = useState(false);
  const phoneHref = tenant.phone ? `tel:${tenant.phone.replace(/[^\d+]/g, "")}` : undefined;
  const suspended = tenant.status === "suspended";
  const logo = tenant.logo_url && !logoBroken ? (
    <img src={tenant.logo_url} alt={`${tenant.name} logotipi`} onError={() => setLogoBroken(true)} className="h-full w-full object-contain" width={160} height={160} fetchPriority="high" />
  ) : (
    <span className="text-2xl font-extrabold text-[var(--pl-deep)]">{initials}</span>
  );
  return (
    <main className="partner-landing min-h-screen bg-[var(--pl-paper)] text-[var(--pl-deep)]">
      <section className="relative overflow-hidden bg-[image:var(--pl-gradient)] text-[var(--pl-paper)]">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
          <a href="#top" className="flex min-w-0 items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--pl-paper)] p-1">{logo}</span>
            <span className="truncate text-lg font-extrabold tracking-wide">{tenant.name}</span>
          </a>
          <div className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <a href="#kurslar" className="opacity-80 hover:opacity-100">Kurslar</a>
            <a href="#afzallik" className="opacity-80 hover:opacity-100">Afzalliklar</a>
            <a href="#aloqa" className="opacity-80 hover:opacity-100">Aloqa</a>
          </div>
          {!suspended && (
            <Link to="/auth" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--pl-sky)]/50 px-4 py-2 text-sm font-semibold hover:bg-[var(--pl-paper)]/10">
              <LogIn className="h-4 w-4" /> Kabinet
            </Link>
          )}
        </nav>
        <div id="top" className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-10 md:grid-cols-[1.2fr_1fr] md:pb-28 md:pt-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-[var(--pl-paper)]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pl-sky)]">
              <Sparkles className="h-3.5 w-3.5" /> Yangi guruhlarga qabul ochiq
            </p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] md:text-6xl">
              Ingliz tilini <span className="text-[var(--pl-sky)]">ishonch bilan</span> o‘rganing
            </h1>
            <p className="mt-5 max-w-xl text-base opacity-80 md:text-lg">
              {tenant.name} o‘quv markazida bolalar va kattalar uchun General English, CEFR va IELTS kurslari.
            </p>
            {suspended ? (
              <p className="mt-8 rounded-lg bg-destructive/20 p-3 text-sm">Markaz vaqtincha faol emas.</p>
            ) : (
              <div className="mt-8 flex flex-wrap gap-3">
                {phoneHref && (
                  <a href={phoneHref} className="inline-flex items-center gap-2 rounded-full bg-[var(--pl-paper)] px-6 py-3.5 text-sm font-bold text-[var(--pl-deep)] shadow-lg hover:opacity-90">
                    Darsga yozilish <ArrowRight className="h-4 w-4" />
                  </a>
                )}
                <Link to="/auth" className="inline-flex items-center gap-2 rounded-full bg-[var(--pl-blue)] px-6 py-3.5 text-sm font-bold text-[var(--pl-paper)] hover:opacity-90">
                  <LogIn className="h-4 w-4" /> Kabinetga kirish
                </Link>
              </div>
            )}
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-[var(--pl-blue)]/30 blur-3xl" />
            <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-[2rem] bg-[var(--pl-paper)] p-6 shadow-2xl">{logo}</div>
          </div>
        </div>
      </section>

      <section id="kurslar" className="mx-auto max-w-6xl px-5 py-20">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--pl-blue)]">Kurslar</p>
        <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">Har bir darajaga mos yo‘nalish</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PARTNER_COURSES.map((c) => (
            <article key={c.title} className="group rounded-2xl border border-[var(--pl-blue)]/15 bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--pl-blue)]/10 text-[var(--pl-blue)]"><Languages className="h-5 w-5" /></span>
              <h3 className="mt-5 text-lg font-extrabold">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.text}</p>
              <p className="mt-5 text-xs font-bold text-[var(--pl-blue)]">{c.tag}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="afzallik" className="bg-[image:var(--pl-gradient)] text-[var(--pl-paper)]">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-3xl font-extrabold md:text-4xl">Nima uchun {tenant.name}?</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PARTNER_PERKS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-[var(--pl-paper)]/10 bg-[var(--pl-paper)]/5 p-6 backdrop-blur">
                <Icon className="h-6 w-6 text-[var(--pl-sky)]" />
                <h3 className="mt-4 font-extrabold">{title}</h3>
                <p className="mt-2 text-sm opacity-75">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="aloqa" className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid overflow-hidden rounded-3xl border border-[var(--pl-blue)]/15 bg-card shadow-xl md:grid-cols-[1fr_1.1fr]">
          <div className="bg-[image:var(--pl-gradient)] p-8 text-[var(--pl-paper)] md:p-12">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[var(--pl-sky)]">Aloqa</p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">Bepul sinov darsiga yoziling</h2>
            <p className="mt-3 opacity-80">Ariza qoldiring — administrator siz bilan bog‘lanib, darajangizni aniqlaydi va mos guruhga joylashtiradi.</p>
            <ul className="mt-8 space-y-4 text-sm">
              {tenant.phone && (
                <li><a href={phoneHref} className="flex items-center gap-3 hover:opacity-90"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--pl-paper)]/10"><Phone className="h-4 w-4" /></span>{tenant.phone}</a></li>
              )}
              {tenant.address && (
                <li className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--pl-paper)]/10"><MapPin className="h-4 w-4" /></span>{tenant.address}</li>
              )}
            </ul>
          </div>
          <PartnerLeadForm />
        </div>
      </section>

      <footer className="border-t border-[var(--pl-blue)]/10 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {tenant.name}. Barcha huquqlar himoyalangan.
      </footer>
    </main>
  );
}

function Index() {
  const tenant = Route.useLoaderData();
  useEffect(() => {
    if (!tenant) return;
    document.querySelectorAll('link[rel~="icon"][href*="akhmad-"], link[rel="apple-touch-icon"][href*="akhmad-"]').forEach((el) => el.remove());
  }, [tenant]);
  if (tenant) return <TenantHome tenant={tenant} />;
  return (
    <main className="relative min-h-screen bg-transparent text-foreground">
      <BackgroundAnimation variant="hero" />
      <Header />
      <Hero />
      <FloatingDock />
      <IntroVideo />
      <Courses />
      <Teachers />
      <Advantages />
      <Contact />
      <Footer />
    </main>
  );
}
