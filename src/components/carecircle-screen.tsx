import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  HeartHandshake,
  LayoutDashboard,
  ClipboardList,
  CalendarDays,
  Phone,
  MessageCircle,
  Star,
  Settings,
  LogOut,
  Bell,
  ChevronRight,
  ArrowRight,
  Plus,
  ShoppingBasket,
  Pill,
  Stethoscope,
  Car,
  Monitor,
  HelpingHand,
  Clock,
  MapPin,
  Check,
  ShieldCheck,
  Menu,
  X,
  LifeBuoy,
  Users,
  CircleCheck,
  Leaf,
  Send,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useCareCircle } from "./carecircle-provider";
import {
  categories,
  demoRequests,
  nextStatus,
  canAdvance,
  type Assistance,
  type Role,
} from "@/lib/carecircle";
import community from "@/assets/community.asset.json";

export type Screen =
  | "overview"
  | "requests"
  | "appointments"
  | "contacts"
  | "messages"
  | "feedback"
  | "settings"
  | "admin";
const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard, screen: "overview" },
  { to: "/requests", label: "My requests", icon: ClipboardList, screen: "requests" },
  { to: "/appointments", label: "Appointments", icon: CalendarDays, screen: "appointments" },
  { to: "/contacts", label: "Emergency contacts", icon: Phone, screen: "contacts" },
  { to: "/messages", label: "Messages", icon: MessageCircle, screen: "messages" },
  { to: "/feedback", label: "Feedback", icon: Star, screen: "feedback" },
] as const;
const categoryIcons = [Stethoscope, Pill, ShoppingBasket, Car, Monitor, HelpingHand];
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function CareCircleScreen({ screen = "overview" }: { screen?: Screen }) {
  const state = useCareCircle();
  const demo = !state.userId;
  const role: Role =
    state.data?.role === "admin"
      ? "admin"
      : state.data?.role === "volunteer"
        ? "volunteer"
        : "elderly";
  const name = demo ? "Margaret" : state.data?.profile?.name || "friend";
  const requests = demo ? demoRequests : (state.data?.requests ?? []);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup" | "forgot">("login");
  const [authRole, setAuthRole] = useState<"elderly" | "volunteer">("elderly");
  const [requestOpen, setRequestOpen] = useState(false);
  const [category, setCategory] = useState<string>("Groceries");
  const [selected, setSelected] = useState<Assistance | null>(null);
  const [filter, setFilter] = useState("All requests");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackRequest, setFeedbackRequest] = useState<Assistance | null>(null);
  const [thread, setThread] = useState<string>("");
  const [noticeOpen, setNoticeOpen] = useState(false);
  const requireLogin = () => {
    if (demo) {
      setAuthOpen(true);
      return false;
    }
    return true;
  };
  const run = async (
    action: () => PromiseLike<{ error: { message: string } | null }>,
    message: string,
  ) => {
    setBusy(true);
    try {
      const result = await action();
      if (result.error) throw new Error(result.error.message);
      await state.refresh();
      toast.success(message);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  };
  const requestHelp = (value?: string) => {
    if (!requireLogin()) return;
    setCategory(value ?? "Groceries");
    setRequestOpen(true);
  };
  const submitAuth = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    const email = String(form.get("email"));
    const password = String(form.get("password") ?? "");
    try {
      if (authMode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Check your email for a password reset link.");
      } else if (authMode === "signup") {
        sessionStorage.setItem("carecircle-role", authRole);
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { name: String(form.get("name")), phone: String(form.get("phone")) },
          },
        });
        if (error) throw error;
        toast.success("Check your email to confirm your account, then sign in.");
        setAuthMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const chosen = sessionStorage.getItem("carecircle-role");
        if (chosen === "volunteer" || chosen === "elderly") {
          const result = await supabase.rpc("choose_carecircle_role", { chosen });
          if (!result.error) sessionStorage.removeItem("carecircle-role");
        }
        await state.refresh();
        setAuthOpen(false);
        toast.success("Welcome to CareCircle.");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  };
  const oauth = async (provider: "google" | "lovable") => {
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    if (result.error) toast.error(result.error.message);
    else setAuthOpen(false);
  };
  const submitRequest = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!state.userId) return;
    const form = new FormData(e.currentTarget);
    if (
      await run(
        () =>
          supabase
            .from("assistance_requests")
            .insert({
              elderly_id: state.userId ?? "",
              requester_name: name,
              category,
              title: String(form.get("title")),
              description: String(form.get("description")),
              preferred_at: new Date(String(form.get("date"))).toISOString(),
              location: String(form.get("location")),
            }),
        "Your assistance request has been sent.",
      )
    )
      setRequestOpen(false);
  };
  const advance = async (r: Assistance) => {
    if (!requireLogin()) return;
    const next = nextStatus(r.status);
    if (!next) return;
    if (
      await run(
        () => supabase.rpc("advance_request", { request_id: r.id, next_status: next }),
        `Request ${next.toLowerCase()}.`,
      )
    )
      setSelected(null);
  };
  const submitExtra = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!state.userId) return;
    const f = new FormData(e.currentTarget);
    const ok =
      screen === "contacts"
        ? await run(
            () =>
              supabase
                .from("emergency_contacts")
                .insert({
                  user_id: state.userId ?? "",
                  name: String(f.get("name")),
                  relationship: String(f.get("relationship")),
                  phone: String(f.get("phone")),
                }),
            "Emergency contact saved.",
          )
        : await run(
            () =>
              supabase
                .from("appointments")
                .insert({
                  user_id: state.userId ?? "",
                  title: String(f.get("title")),
                  scheduled_at: new Date(String(f.get("date"))).toISOString(),
                  location: String(f.get("location")),
                }),
            "Appointment saved.",
          );
    if (ok) setAddOpen(false);
  };
  const completed = requests.filter((r) => r.status === "Completed");
  const active = requests.filter((r) => ["Accepted", "In Progress"].includes(r.status));
  const pending = requests.filter((r) => r.status === "Pending");
  const shown = requests.filter((r) => filter === "All requests" || r.status === filter);
  const titles: Record<Screen, string> = {
    overview: "Overview",
    requests: role === "volunteer" ? "Community requests" : "My requests",
    appointments: "Appointments",
    contacts: "Emergency contacts",
    messages: "Messages",
    feedback: "Feedback",
    settings: "My account",
    admin: "Administration",
  };
  const appointments = demo
    ? [
        {
          id: "demo-appt",
          title: "Routine health check-up",
          scheduled_at: "2026-12-10T09:30:00",
          location: "City Care Hospital",
          notes: "",
          user_id: "demo",
        },
      ]
    : (state.data?.appointments ?? []);
  const contacts = demo
    ? [
        {
          id: "demo-contact",
          name: "Sarah Williams",
          relationship: "Daughter",
          phone: "",
          user_id: "demo",
        },
      ]
    : (state.data?.contacts ?? []);
  const card = (r: Assistance) => {
    const Icon = categoryIcons[categories.findIndex((c) => c === r.category)] ?? HelpingHand;
    return (
      <article className="request-card" key={r.id}>
        <div className="request-card-top">
          <span
            className={`category-icon tone-${categories.indexOf(r.category as (typeof categories)[number])}`}
          >
            <Icon size={22} />
          </span>
          <span className={`status status-${r.status.replace(" ", "-").toLowerCase()}`}>
            <span />
            {r.status}
          </span>
        </div>
        <span className="eyebrow">{r.category}</span>
        <h3>{r.title}</h3>
        <p>{r.description}</p>
        <div className="request-date">
          <CalendarDays size={15} />
          {formatDate(r.preferred_at)}
          <span>·</span>
          {formatTime(r.preferred_at)}
        </div>
        <div className="request-card-bottom">
          {r.volunteer_name ? (
            <div className="assigned">
              <span className="mini-avatar">{r.volunteer_name.slice(0, 1)}</span>
              <span>
                {r.volunteer_name}
                <small>Your volunteer</small>
              </span>
            </div>
          ) : (
            <span className="waiting">
              <Clock size={16} />
              Awaiting a volunteer
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label={`View ${r.title}`}
            onClick={() => setSelected(r)}
          >
            <ArrowRight />
          </Button>
        </div>
      </article>
    );
  };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <Link to="/" className="brand">
          <span className="brand-symbol">
            <HeartHandshake size={28} />
          </span>
          <span>
            CareCircle<small>A little help. A lot of heart.</small>
          </span>
        </Link>
        <Button
          className="mobile-close"
          variant="ghost"
          size="icon"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        >
          <X />
        </Button>
        <div className="sidebar-label">YOUR SPACE</div>
        <nav>
          {navigation.map((item) => (
            <Button
              asChild
              variant="ghost"
              className={`nav-item ${screen === item.screen ? "nav-active" : ""}`}
              key={item.to}
            >
              <Link to={item.to} onClick={() => setMobileOpen(false)}>
                <item.icon size={21} />
                <span>
                  {item.screen === "requests" && role === "volunteer"
                    ? "Community requests"
                    : item.label}
                </span>
                {item.screen === "messages" && !demo && Boolean(state.data?.messages.length) && (
                  <span className="nav-count">{state.data?.messages.length}</span>
                )}
              </Link>
            </Button>
          ))}
          {role === "admin" && (
            <Button
              asChild
              variant="ghost"
              className={`nav-item ${screen === "admin" ? "nav-active" : ""}`}
            >
              <Link to="/admin">
                <Users />
                Administration
              </Link>
            </Button>
          )}
        </nav>
        <div className="sidebar-help">
          <span className="help-symbol">
            <HeartHandshake size={24} />
          </span>
          <h4>You’re never alone.</h4>
          <p>
            Your community is here
            <br />
            when you need a hand.
          </p>
          <Button
            variant="link"
            onClick={() => {
              if (requireLogin()) setNoticeOpen(true);
            }}
          >
            Get in touch <ArrowRight size={14} />
          </Button>
        </div>
        <div className="sidebar-bottom">
          <Button
            asChild
            variant="ghost"
            className={`nav-item ${screen === "settings" ? "nav-active" : ""}`}
          >
            <Link to="/settings">
              <Settings />
              Settings
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="nav-item"
            onClick={() => (demo ? setAuthOpen(true) : void supabase.auth.signOut())}
          >
            <LogOut />
            {demo ? "Sign in" : "Sign out"}
          </Button>
          <div className="sidebar-profile">
            <span className="avatar">{name.slice(0, 1)}</span>
            <div>
              <strong>{name}</strong>
              <span>
                {demo
                  ? "Example elderly account"
                  : `${role.charAt(0).toUpperCase()}${role.slice(1)} member`}
              </span>
            </div>
            <ShieldCheck size={17} />
          </div>
        </div>
      </aside>
      <div className="app-body">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu />
            </Button>
            <span>My dashboard</span>
            <ChevronRight size={14} />
            <strong>{titles[screen]}</strong>
          </div>
          <div className="topbar-actions">
            {demo && (
              <Button variant="outline" size="sm" onClick={() => setAuthOpen(true)}>
                Sign in
              </Button>
            )}
            <span className="community-label">
              <span />
              Your caring community
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() => setNoticeOpen(true)}
            >
              <Bell size={20} />
            </Button>
            <span className="avatar small">{name.slice(0, 1)}</span>
          </div>
        </header>
        <main className="main-content">
          {demo && (
            <div className="demo-note">
              <Leaf size={14} />
              You’re exploring an example dashboard.
              <Button variant="link" onClick={() => setAuthOpen(true)}>
                Join your circle <ArrowRight size={14} />
              </Button>
            </div>
          )}
          {state.loading ? (
            <div className="empty-state">Loading your CareCircle…</div>
          ) : state.error ? (
            <div className="empty-state">
              <h3>We couldn’t load your information.</h3>
              <Button onClick={() => void state.refresh()}>Try again</Button>
            </div>
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">
                    {screen === "overview" ? "A LITTLE SUPPORT, EVERY DAY" : "YOUR CARECIRCLE"}
                  </div>
                  <h1>
                    {screen === "overview"
                      ? `Good morning, ${name.split(" ")[0]}.`
                      : titles[screen]}
                    {screen === "overview" && (
                      <span className="greeting-leaf">
                        <Leaf size={27} />
                      </span>
                    )}
                  </h1>
                  <p>
                    {screen === "overview"
                      ? "It’s a good day to feel connected. We’re here for you."
                      : screen === "requests"
                        ? "A helping hand, from request to completion."
                        : screen === "appointments"
                          ? "Keep a little space for your health and wellbeing."
                          : screen === "contacts"
                            ? "Keep the people you trust close."
                            : screen === "messages"
                              ? "Stay connected with your volunteer."
                              : screen === "feedback"
                                ? "A thank you goes a long way."
                                : "Your information, all in one place."}
                  </p>
                </div>
                {role === "elderly" && ["overview", "requests"].includes(screen) && (
                  <Button className="large-button" onClick={() => requestHelp()}>
                    <Plus size={19} />
                    Request assistance
                  </Button>
                )}
                {["appointments", "contacts"].includes(screen) && (
                  <Button
                    onClick={() => {
                      if (requireLogin()) setAddOpen(true);
                    }}
                  >
                    <Plus />
                    Add {screen === "contacts" ? "contact" : "appointment"}
                  </Button>
                )}
              </div>
              {screen === "overview" && (
                <>
                  <section className="welcome-banner">
                    <img
                      src={community.url}
                      alt="An elderly woman and a community volunteer sharing a warm moment in a garden"
                    />
                    <div className="banner-content">
                      <span className="banner-eyebrow">
                        <HeartHandshake size={16} />
                        CARE STARTS WITH CONNECTION
                      </span>
                      <h2>
                        A helping hand.
                        <br />A familiar smile.
                      </h2>
                      <p>
                        From everyday errands to important appointments,
                        <br className="desktop-break" /> a kind neighbor is just a request away.
                      </p>
                      <Button variant="banner" onClick={() => requestHelp()}>
                        Let’s find you some help <ArrowRight size={17} />
                      </Button>
                    </div>
                    <div className="photo-caption">
                      <ShieldCheck size={16} />
                      Together, we make everyday easier.
                    </div>
                  </section>
                  <section className="stats-row">
                    {[
                      {
                        label: role === "volunteer" ? "Available requests" : "Active requests",
                        value: role === "volunteer" ? pending.length : active.length,
                        note:
                          role === "volunteer"
                            ? "Neighbors who need a hand"
                            : "A helping hand is on the way",
                        icon: ClipboardList,
                        tone: "green",
                      },
                      {
                        label: "Pending requests",
                        value: pending.length,
                        note: "Finding your perfect match",
                        icon: Clock,
                        tone: "amber",
                      },
                      {
                        label: "Completed requests",
                        value: completed.length,
                        note: "Little moments of kindness",
                        icon: CircleCheck,
                        tone: "blue",
                      },
                    ].map((s) => (
                      <div className="stat" key={s.label}>
                        <span className={`stat-icon ${s.tone}`}>
                          <s.icon size={24} />
                        </span>
                        <div>
                          <span>{s.label}</span>
                          <div className="stat-value">{String(s.value).padStart(2, "0")}</div>
                          <small>{s.note}</small>
                        </div>
                      </div>
                    ))}
                  </section>
                  <section className="assistance-section">
                    <div className="section-heading">
                      <div>
                        <h2>What can we help you with?</h2>
                        <p>A little support can make a big difference.</p>
                      </div>
                    </div>
                    <div className="category-grid">
                      {categories.map((c, i) => {
                        const Icon = categoryIcons[i] ?? HelpingHand;
                        return (
                          <Button
                            variant="category"
                            className={`tone-${i}`}
                            key={c}
                            onClick={() => requestHelp(c)}
                          >
                            <span>
                              <Icon size={25} />
                            </span>
                            {c === "Hospital / medical"
                              ? "Medical assistance"
                              : c === "Groceries"
                                ? "Grocery shopping"
                                : c === "Other"
                                  ? "Something else"
                                  : c}
                          </Button>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}
              {["overview", "requests"].includes(screen) && (
                <section className="requests-section">
                  <div className="section-heading">
                    <div>
                      <h2>
                        {role === "volunteer" ? "Your community needs you" : "Your recent requests"}
                      </h2>
                      <p>
                        {screen === "overview"
                          ? "Every request, a step closer to a little more ease."
                          : `${requests.length} assistance requests`}
                      </p>
                    </div>
                    {screen === "overview" && (
                      <Button asChild variant="link">
                        <Link to="/requests">
                          View all requests <ArrowRight size={16} />
                        </Link>
                      </Button>
                    )}
                  </div>
                  {screen === "requests" && (
                    <div className="filter-tabs">
                      {["All requests", "Pending", "Accepted", "In Progress", "Completed"].map(
                        (f) => (
                          <Button
                            key={f}
                            variant={filter === f ? "default" : "ghost"}
                            onClick={() => setFilter(f)}
                          >
                            {f}
                          </Button>
                        ),
                      )}
                    </div>
                  )}
                  <div className="request-grid">
                    {(screen === "overview" ? requests.slice(0, 3) : shown).map(card)}
                  </div>
                  {requests.length === 0 && (
                    <div className="empty-state">
                      <ClipboardList size={32} />
                      <h3>
                        {role === "volunteer"
                          ? "No requests available yet"
                          : "Your circle is ready to help"}
                      </h3>
                      <p>
                        {role === "volunteer"
                          ? "Check back for new requests from your neighbors."
                          : "Your assistance requests will appear here."}
                      </p>
                      {role === "elderly" && (
                        <Button onClick={() => requestHelp()}>
                          <Plus />
                          Request assistance
                        </Button>
                      )}
                    </div>
                  )}
                </section>
              )}
              {screen === "overview" && (
                <section className="lower-grid">
                  <div className="appointments-preview">
                    <div className="section-heading">
                      <h2>
                        <CalendarDays size={20} />
                        Coming up next
                      </h2>
                      <Button asChild variant="link">
                        <Link to="/appointments">
                          View all <ArrowRight size={14} />
                        </Link>
                      </Button>
                    </div>
                    {appointments.slice(0, 1).map((a) => (
                      <div className="appointment-row" key={a.id}>
                        <div className="date-tile">
                          <span>
                            {new Date(a.scheduled_at).toLocaleDateString("en-US", {
                              month: "short",
                            })}
                          </span>
                          <strong>{new Date(a.scheduled_at).getDate()}</strong>
                        </div>
                        <div>
                          <h3>{a.title}</h3>
                          <p>
                            <Clock size={14} />
                            {formatTime(a.scheduled_at)} <span>·</span> {a.location}
                          </p>
                        </div>
                      </div>
                    ))}
                    {appointments.length === 0 && (
                      <p className="muted-note">
                        No upcoming appointments. A little breathing room.
                      </p>
                    )}
                  </div>
                  <div className="contact-preview">
                    <span className="contact-icon">
                      <Phone size={23} />
                    </span>
                    <div>
                      <h3>Your people, one call away.</h3>
                      <p>Keep your loved ones close, whenever you need them.</p>
                      <Button asChild variant="link">
                        <Link to="/contacts">
                          Emergency contacts <ArrowRight size={14} />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </section>
              )}
              {screen === "appointments" && (
                <div className="list-section">
                  {appointments.map((a) => (
                    <div className="record-row" key={a.id}>
                      <div className="date-tile">
                        <span>{formatDate(a.scheduled_at).split(" ")[0]}</span>
                        <strong>{new Date(a.scheduled_at).getDate()}</strong>
                      </div>
                      <div>
                        <h3>{a.title}</h3>
                        <p>
                          {formatDate(a.scheduled_at)} · {formatTime(a.scheduled_at)}
                        </p>
                        <p>
                          <MapPin size={14} />
                          {a.location}
                        </p>
                      </div>
                      {!demo && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${a.title}`}
                          onClick={() =>
                            void run(
                              () => supabase.from("appointments").delete().eq("id", a.id),
                              "Appointment removed.",
                            )
                          }
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  ))}
                  {!appointments.length && (
                    <div className="empty-state">No appointments scheduled yet.</div>
                  )}
                </div>
              )}
              {screen === "contacts" && (
                <div className="list-section">
                  {contacts.map((c) => (
                    <div className="record-row" key={c.id}>
                      <span className="avatar">{c.name.slice(0, 1)}</span>
                      <div>
                        <h3>{c.name}</h3>
                        <p>{c.relationship}</p>
                        <p>{c.phone || "Example contact — add your own phone number"}</p>
                      </div>
                      {c.phone && (
                        <Button asChild variant="outline">
                          <a href={`tel:${c.phone}`}>
                            <Phone />
                            Call
                          </a>
                        </Button>
                      )}
                      {!demo && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete ${c.name}`}
                          onClick={() =>
                            void run(
                              () => supabase.from("emergency_contacts").delete().eq("id", c.id),
                              "Contact removed.",
                            )
                          }
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  ))}
                  {!contacts.length && (
                    <div className="empty-state">
                      Add a family member or friend you can call when you need them.
                    </div>
                  )}
                </div>
              )}
              {screen === "messages" && (
                <section className="messages-layout">
                  <div className="thread-list">
                    {requests
                      .filter((r) => r.volunteer_id)
                      .map((r) => (
                        <Button
                          variant={thread === r.id ? "secondary" : "ghost"}
                          key={r.id}
                          onClick={() => setThread(r.id)}
                        >
                          <MessageCircle />
                          <span>
                            {role === "volunteer" ? r.requester_name : r.volunteer_name}
                            <small>{r.title}</small>
                          </span>
                        </Button>
                      ))}
                  </div>
                  <div className="conversation">
                    {thread ? (
                      <>
                        <h3>{requests.find((r) => r.id === thread)?.title}</h3>
                        <div className="message-feed">
                          {(state.data?.messages ?? [])
                            .filter((m) => m.request_id === thread)
                            .map((m) => (
                              <div
                                key={m.id}
                                className={`message-bubble ${m.sender_id === state.userId ? "own" : ""}`}
                              >
                                <p>{m.body}</p>
                                <small>{formatTime(m.created_at)}</small>
                              </div>
                            ))}
                          {!(state.data?.messages ?? []).some((m) => m.request_id === thread) && (
                            <p className="muted-note">No messages yet.</p>
                          )}
                        </div>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            if (!requireLogin()) return;
                            const form = e.currentTarget;
                            const f = new FormData(form);
                            if (
                              await run(
                                () =>
                                  supabase
                                    .from("messages")
                                    .insert({
                                      request_id: thread,
                                      sender_id: state.userId ?? "",
                                      body: String(f.get("body")),
                                    }),
                                "Message sent.",
                              )
                            )
                              form.reset();
                          }}
                        >
                          <Input
                            name="body"
                            aria-label="Your message"
                            placeholder="Write a message…"
                            required
                            maxLength={2000}
                          />
                          <Button type="submit" disabled={busy} aria-label="Send message">
                            <Send />
                          </Button>
                        </form>
                      </>
                    ) : (
                      <div className="empty-state">
                        <MessageCircle size={32} />
                        <h3>Your conversations</h3>
                        <p>Select an assigned request to message your volunteer.</p>
                      </div>
                    )}
                  </div>
                </section>
              )}
              {screen === "feedback" && (
                <div className="list-section">
                  {completed.map((r) => {
                    const f = state.data?.feedback.find((x) => x.request_id === r.id);
                    return (
                      <div className="record-row" key={r.id}>
                        <span className="stat-icon amber">
                          <Star />
                        </span>
                        <div>
                          <h3>{r.title}</h3>
                          <p>{r.volunteer_name}</p>
                          {f && (
                            <p>
                              {"★".repeat(f.rating)} — {f.comment}
                            </p>
                          )}
                        </div>
                        {!f && role === "elderly" && (
                          <Button
                            variant="outline"
                            onClick={() => {
                              if (requireLogin()) setFeedbackRequest(r);
                            }}
                          >
                            Leave feedback
                          </Button>
                        )}
                      </div>
                    );
                  })}
                  {!completed.length && (
                    <div className="empty-state">
                      You can leave feedback after your assistance is completed.
                    </div>
                  )}
                </div>
              )}
              {screen === "settings" &&
                (demo ? (
                  <div className="empty-state">
                    <Button onClick={() => setAuthOpen(true)}>
                      Sign in to manage your account
                    </Button>
                  </div>
                ) : (
                  <form
                    className="settings-form"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      await run(
                        () =>
                          supabase
                            .from("profiles")
                            .update({ name: String(f.get("name")), phone: String(f.get("phone")) })
                            .eq("id", state.userId ?? ""),
                        "Profile updated.",
                      );
                    }}
                  >
                    <h2>Personal details</h2>
                    <label>
                      Full name
                      <Input name="name" required defaultValue={state.data?.profile?.name} />
                    </label>
                    <label>
                      Phone number
                      <Input type="tel" name="phone" defaultValue={state.data?.profile?.phone} />
                    </label>
                    <Button disabled={busy}>Save changes</Button>
                    <hr />
                    <h2>Your role</h2>
                    <p>
                      Current role: {role}. Roles can be changed before your first assistance
                      request.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        void run(
                          () =>
                            supabase.rpc("choose_carecircle_role", {
                              chosen: role === "volunteer" ? "elderly" : "volunteer",
                            }),
                          "Account role updated.",
                        )
                      }
                    >
                      Become {role === "volunteer" ? "an elderly member" : "a volunteer"}
                    </Button>
                    {role === "volunteer" && (
                      <label className="availability-label">
                        <input
                          type="checkbox"
                          checked={state.data?.preferences?.available ?? true}
                          onChange={(e) =>
                            void run(
                              () =>
                                supabase
                                  .from("volunteer_preferences")
                                  .upsert({
                                    user_id: state.userId ?? "",
                                    available: e.target.checked,
                                  }),
                              "Availability updated.",
                            )
                          }
                        />
                        Available to volunteer
                      </label>
                    )}
                  </form>
                ))}
              {screen === "admin" &&
                (role !== "admin" ? (
                  <div className="empty-state">
                    <ShieldCheck size={32} />
                    <h3>Administrator access required</h3>
                    <p>Only authorized administrators can manage the community.</p>
                  </div>
                ) : (
                  <>
                    <section className="stats-row">
                      <div className="stat">
                        <Users />
                        <div>
                          <span>Community members</span>
                          <h2>{state.data?.users.length}</h2>
                        </div>
                      </div>
                      <div className="stat">
                        <ClipboardList />
                        <div>
                          <span>Assistance requests</span>
                          <h2>{requests.length}</h2>
                        </div>
                      </div>
                      <div className="stat">
                        <Star />
                        <div>
                          <span>Feedback received</span>
                          <h2>{state.data?.feedback.length}</h2>
                        </div>
                      </div>
                    </section>
                    <h2>Community members</h2>
                    <div className="list-section">
                      {state.data?.users.map((u) => (
                        <div className="record-row" key={u.id}>
                          <span className="avatar">{u.name.slice(0, 1)}</span>
                          <div>
                            <h3>{u.name || "New member"}</h3>
                            <p>
                              {u.phone} · {u.is_active ? "Active" : "Suspended"}
                            </p>
                          </div>
                          <Button
                            variant="outline"
                            disabled={u.id === state.userId}
                            onClick={() =>
                              void run(
                                () =>
                                  supabase.rpc("admin_set_active", {
                                    profile_id: u.id,
                                    active: !u.is_active,
                                  }),
                                "Account updated.",
                              )
                            }
                          >
                            {u.is_active ? "Suspend" : "Restore"}
                          </Button>
                        </div>
                      ))}
                    </div>
                    <h2>Assistance requests</h2>
                    <div className="request-grid">{requests.map(card)}</div>
                    <h2>Community feedback</h2>
                    {state.data?.feedback.map((f) => (
                      <div className="record-row" key={f.id}>
                        <Star />
                        <p>
                          {f.rating}/5 · {f.comment}
                        </p>
                      </div>
                    ))}
                  </>
                ))}
            </>
          )}
          <footer className="app-footer">
            <span>
              <HeartHandshake size={16} />
              Made for a community that cares.
            </span>
            <span>
              CareCircle <span>·</span> Every little kindness counts.
            </span>
          </footer>
        </main>
      </div>
      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {authMode === "signup"
                ? "Join your CareCircle"
                : authMode === "forgot"
                  ? "Reset your password"
                  : "Welcome to CareCircle"}
            </DialogTitle>
            <DialogDescription>
              {authMode === "signup"
                ? "A caring community starts with you."
                : "A little help. A lot of heart."}
            </DialogDescription>
          </DialogHeader>
          <form className="dialog-form" onSubmit={submitAuth}>
            {authMode === "signup" && (
              <>
                <label>
                  Full name
                  <Input name="name" required autoComplete="name" />
                </label>
                <label>
                  Phone number
                  <Input name="phone" type="tel" required autoComplete="tel" />
                </label>
                <label>
                  I am
                  <select
                    value={authRole}
                    onChange={(e) =>
                      setAuthRole(e.target.value === "volunteer" ? "volunteer" : "elderly")
                    }
                  >
                    <option value="elderly">An elderly person looking for help</option>
                    <option value="volunteer">A volunteer who wants to help</option>
                  </select>
                </label>
              </>
            )}
            <label>
              Email address
              <Input name="email" type="email" required autoComplete="email" />
            </label>
            {authMode !== "forgot" && (
              <label>
                Password
                <Input
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                />
              </label>
            )}
            <Button disabled={busy} type="submit">
              {busy
                ? "Please wait…"
                : authMode === "signup"
                  ? "Create account"
                  : authMode === "forgot"
                    ? "Send reset link"
                    : "Sign in"}
            </Button>
          </form>
          {authMode === "login" && (
            <Button variant="link" onClick={() => setAuthMode("forgot")}>
              Forgot password?
            </Button>
          )}
          {authMode !== "forgot" && (
            <>
              <div className="auth-divider">or</div>
              <Button variant="google" onClick={() => void oauth("google")}>
                <GoogleMark />
                Continue with Google
              </Button>
              <Button variant="outline" onClick={() => void oauth("lovable")}>
                <LovableMark />
                Continue with Lovable
              </Button>
            </>
          )}
          <Button
            variant="link"
            onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}
          >
            {authMode === "login"
              ? "New here? Create an account"
              : "Already have an account? Sign in"}
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a helping hand</DialogTitle>
            <DialogDescription>
              Tell your community what would make your day easier.
            </DialogDescription>
          </DialogHeader>
          <form className="dialog-form" onSubmit={submitRequest}>
            <label>
              Assistance category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Request title
              <Input
                name="title"
                required
                minLength={3}
                maxLength={120}
                placeholder="e.g. Help with weekly groceries"
              />
            </label>
            <label>
              How can we help?
              <Textarea
                name="description"
                required
                minLength={5}
                maxLength={2000}
                placeholder="Share the details your volunteer should know."
              />
            </label>
            <label>
              Preferred date and time
              <Input
                name="date"
                type="datetime-local"
                required
                min={new Date().toISOString().slice(0, 16)}
              />
            </label>
            <label>
              Location
              <Input name="location" required placeholder="Where do you need assistance?" />
            </label>
            <Button type="submit" disabled={busy}>
              {busy ? "Sending…" : "Send assistance request"}
              <ArrowRight />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(o) => {
          if (!o) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
            <DialogDescription>
              {selected?.category} · {selected?.status}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <>
              <p>{selected.description}</p>
              <p className="detail-line">
                <CalendarDays />
                {formatDate(selected.preferred_at)} · {formatTime(selected.preferred_at)}
              </p>
              <p className="detail-line">
                <MapPin />
                {selected.location}
              </p>
              <p>Requested by {selected.requester_name}</p>
              {selected.volunteer_name && <p>Volunteer: {selected.volunteer_name}</p>}
              <div className="status-steps">
                {["Pending", "Accepted", "In Progress", "Completed"].map((s, i) => (
                  <div
                    className={
                      i <=
                      ["Pending", "Accepted", "In Progress", "Completed"].indexOf(selected.status)
                        ? "step-done"
                        : ""
                    }
                    key={s}
                  >
                    <Check size={13} />
                    <span>{s}</span>
                  </div>
                ))}
              </div>
              {state.userId && canAdvance(selected, state.userId, role) && (
                <Button disabled={busy} onClick={() => void advance(selected)}>
                  {selected.status === "Pending"
                    ? "Accept request"
                    : selected.status === "Accepted"
                      ? "Start assistance"
                      : "Mark completed"}
                </Button>
              )}
              {selected.status === "Completed" &&
                role === "elderly" &&
                !state.data?.feedback.some((f) => f.request_id === selected.id) && (
                  <Button
                    onClick={() => {
                      if (requireLogin()) {
                        setFeedbackRequest(selected);
                        setSelected(null);
                      }
                    }}
                  >
                    <Star />
                    Leave feedback
                  </Button>
                )}
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Add {screen === "contacts" ? "an emergency contact" : "an appointment"}
            </DialogTitle>
            <DialogDescription>
              {screen === "contacts" ? "Someone you can count on." : "Make time for what matters."}
            </DialogDescription>
          </DialogHeader>
          <form className="dialog-form" onSubmit={submitExtra}>
            {screen === "contacts" ? (
              <>
                <label>
                  Name
                  <Input name="name" required />
                </label>
                <label>
                  Relationship
                  <Input name="relationship" required />
                </label>
                <label>
                  Phone number
                  <Input name="phone" type="tel" required />
                </label>
              </>
            ) : (
              <>
                <label>
                  Appointment title
                  <Input name="title" required />
                </label>
                <label>
                  Date and time
                  <Input name="date" type="datetime-local" required />
                </label>
                <label>
                  Location
                  <Input name="location" required />
                </label>
              </>
            )}
            <Button disabled={busy}>
              Save {screen === "contacts" ? "contact" : "appointment"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(feedbackRequest)}
        onOpenChange={(o) => {
          if (!o) setFeedbackRequest(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>How was your experience?</DialogTitle>
            <DialogDescription>{feedbackRequest?.title}</DialogDescription>
          </DialogHeader>
          <div className="rating-stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${n} stars`}
                onClick={() => setRating(n)}
                key={n}
              >
                <Star className={n <= rating ? "star-filled" : ""} />
              </Button>
            ))}
          </div>
          <form
            className="dialog-form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!feedbackRequest?.volunteer_id || !state.userId) return;
              const f = new FormData(e.currentTarget);
              if (
                await run(
                  () =>
                    supabase
                      .from("feedback")
                      .insert({
                        request_id: feedbackRequest.id,
                        elderly_id: state.userId ?? "",
                        volunteer_id: feedbackRequest.volunteer_id ?? "",
                        rating,
                        comment: String(f.get("comment")),
                      }),
                  "Thank you for sharing your experience.",
                )
              )
                setFeedbackRequest(null);
            }}
          >
            <label>
              Your feedback
              <Textarea name="comment" maxLength={2000} />
            </label>
            <Button disabled={busy}>Submit feedback</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={noticeOpen} onOpenChange={setNoticeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Your circle updates</DialogTitle>
            <DialogDescription>A little connection goes a long way.</DialogDescription>
          </DialogHeader>
          {active.map((r) => (
            <div className="record-row" key={r.id}>
              <CircleCheck />
              <div>
                <h3>{r.title}</h3>
                <p>
                  {r.volunteer_name} · {r.status}
                </p>
              </div>
            </div>
          ))}
          {!active.length && <p>No new updates right now.</p>}
          <Button asChild variant="outline">
            <Link to="/messages" onClick={() => setNoticeOpen(false)}>
              <MessageCircle />
              Open messages
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/contacts" onClick={() => setNoticeOpen(false)}>
              <LifeBuoy />
              My emergency contacts
            </Link>
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
