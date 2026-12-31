import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, signal, Text, View } from "nsh";
import {
  Button,
  Checkbox,
  Input,
  InputGroup,
  InputGroupAddon,
  Tabs,
  TabsList,
  TabsTrigger,
} from "nsh-ui";
import { LucentIcon, RenderIcon, type IconSource } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";
import { MediaCard, type MediaTrack } from "../shell/media-card.tsx";
import { AgendaRow, WeekCalendar, type WeekDayCell } from "../shell/week-strip.tsx";

export interface StashEntry {
  id: string;
  icon: IconSource;
  title: string;
  subtitle?: string;
  time: string;
  pinned?: boolean;
}

export interface TodoEntry {
  id: string;
  title: string;
  subtitle?: string;
  done: boolean;
}

export interface AgendaEntry {
  id: string;
  time: string;
  title: string;
  location?: string;
}

export interface HomeHubProps {
  greeting?: string;
  dateLabel?: string;
  clockLabel?: string;
  onNotify?: (message: string) => void;
  style?: StyleProp<ViewStyle>;
}

const SAMPLE_TRACKS: readonly MediaTrack[] = [
  {
    title: "Northern Lights",
    artist: "The Quiet Hours",
    durationSec: 214,
    artworkHue: 36,
    artworkGradient:
      "radial-gradient(62% 62% at 62% 46%, #f0d7b8 0%, #c19a6b 42%, #7d7352 78%, #5e6248 100%)",
  },
  {
    title: "Glass Harbour",
    artist: "Kiasmos & Friends",
    durationSec: 248,
    artworkHue: 252,
    artworkGradient:
      "radial-gradient(65% 65% at 35% 35%, #a78bfa 0%, #6366f1 45%, #1e295b 100%)",
  },
];

const WEEK_DAYS: readonly WeekDayCell[] = [
  { day: 11, label: "11" },
  { day: 12, label: "12" },
  { day: 13, label: "13" },
  { day: 14, label: "14", eventDots: 3 },
  { day: 15, label: "15" },
  { day: 16, label: "16", eventDots: 1 },
  { day: 17, label: "17" },
];

function CompactFeedRow(props: {
  icon: IconSource;
  title: string;
  subtitle?: string;
  timestamp?: string;
  pinned?: boolean;
  onPress?: () => void;
  onDismiss?: () => void;
}): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();
  return (
    <View
      role={props.onPress ? "button" : undefined}
      onPress={props.onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingTop: 6,
        paddingBottom: 6,
        paddingLeft: 8,
        paddingRight: 6,
        borderRadius: 11,
        borderCurve: "continuous",
      }}
      hoverStyle={platform.desktop ? { backgroundColor: p().card } : undefined}
    >
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: lucent.radii().badge,
          borderCurve: "continuous",
          backgroundColor: p().card,
          borderWidth: 1,
          borderColor: p().line,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <RenderIcon icon={props.icon} size={14} color={p().mutedForeground} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={{
            fontSize: 13,
            fontWeight: "500",
            color: p().foreground,
            numberOfLines: 1,
            textOverflow: "ellipsis",
          }}
        >
          {props.title}
        </Text>
        {props.subtitle ? (
          <Text
            style={{
              fontSize: 11.5,
              color: p().faintForeground,
              numberOfLines: 1,
              textOverflow: "ellipsis",
            }}
          >
            {props.subtitle}
          </Text>
        ) : null}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {props.timestamp ? (
          <Text style={{ fontSize: 11.5, color: p().faintForeground }}>{props.timestamp}</Text>
        ) : null}
        {props.pinned ? <LucentIcon name="pin" size={12} color={p().primaryBright} /> : null}
        {props.onDismiss ? (
          <Button
            variant="ghost"
            size="xs"
            iconOnly
            icon="x"
            accessibilityLabel={`Remove ${props.title}`}
            onPress={props.onDismiss}
          />
        ) : null}
      </View>
    </View>
  );
}

/**
 * Lucent Home Hub recipe combining `lucent-nsh/shell` (`MediaCard`, `WeekCalendar`, `AgendaRow`)
 * with `nsh-ui` (`Button`, `Input`, `InputGroup`, `Tabs`, `Checkbox`) synchronized via `LucentProvider`.
 */
export function HomeHub(props: HomeHubProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  const tab = signal<"stash" | "todo" | "notif">("stash");
  const trackIdx = signal(0);
  const playing = signal(true);
  const elapsed = signal(83);
  const timerDraft = signal("");
  const focusRunning = signal(false);
  const selectedDay = signal(14);
  const agendaDraft = signal("");

  const stash = signal<StashEntry[]>([
    { id: "s1", icon: "key", title: "482 913", subtitle: "Code from Messages", time: "now" },
    { id: "s2", icon: "copy", title: "Meet at the north entrance, 13:00", time: "now", pinned: true },
    { id: "s3", icon: "image", title: "notepad.exe +1", time: "1 min" },
    { id: "s4", icon: "link", title: "rust-lang.org/learn", time: "8 min" },
  ]);

  const todos = signal<TodoEntry[]>([
    { id: "t1", title: "Verify Lucent glass contrast across 360° hues", subtitle: "Design system", done: false },
    { id: "t2", title: "Confirm dinner time with Ola", subtitle: "19:00", done: false },
  ]);

  const notifications = signal<StashEntry[]>([
    { id: "n1", icon: "bell", title: "Messages · 482 913", subtitle: "Verification code valid for 10 min", time: "now" },
    { id: "n2", icon: "cpu", title: "Lucent Agent · Build passed", subtitle: "18 compositor tests green", time: "4 min" },
  ]);

  const agenda = signal<Record<number, AgendaEntry[]>>({
    14: [
      { id: "a1", time: "16:30", title: "Design review", location: "Small room" },
      { id: "a2", time: "17:30", title: "Call the bank" },
      { id: "a3", time: "19:00", title: "Dinner with Ola" },
    ],
    16: [{ id: "a4", time: "11:00", title: "Coffee at Kazimierz", location: "Kraków" }],
  });

  const addAgenda = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const match = trimmed.match(/\b(\d{1,2}:\d{2})\b/);
    const time = match ? match[1].padStart(5, "0") : "20:00";
    const title = trimmed.replace(/\b\d{1,2}:\d{2}\b/, "").trim() || "New event";
    const day = selectedDay();
    const cur = agenda();
    const next = [...(cur[day] ?? []), { id: `a-${Date.now()}`, time, title }].sort((a, b) =>
      a.time.localeCompare(b.time),
    );
    agenda.set({ ...cur, [day]: next });
    agendaDraft.set("");
    props.onNotify?.(`Added ${time} ${title}`);
  };

  return (
    <View style={[{ gap: 10 }, props.style]}>
      {/* Header */}
      <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
        <View>
          <Text style={{ fontSize: 18, fontWeight: "600", color: p().foreground }}>
            {props.greeting ?? "Good afternoon, Ada"}
          </Text>
          <Text style={{ fontSize: 12, color: p().mutedForeground, marginTop: 2 }}>
            {props.dateLabel ?? "Thursday, May 14"}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text
            style={{
              fontSize: 32,
              fontWeight: "600",
              color: p().foreground,
              fontVariant: ["tabular-nums"],
            }}
          >
            {props.clockLabel ?? "16:29"}
          </Text>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            accessibilityLabel="Toggle color theme"
            onPress={() => lucent.toggleMode()}
          >
            <LucentIcon
              name={lucent.mode() === "dark" ? "sun" : "moon"}
              size={15}
              color={p().mutedForeground}
            />
          </Button>
        </View>
      </View>

      {/* Album-tinted MediaCard */}
      <MediaCard
        track={SAMPLE_TRACKS[trackIdx()]}
        elapsedSec={elapsed()}
        playing={playing()}
        onTogglePlay={() => playing.set(!playing())}
        onPrev={() => {
          trackIdx.set((trackIdx() - 1 + SAMPLE_TRACKS.length) % SAMPLE_TRACKS.length);
          elapsed.set(0);
        }}
        onNext={() => {
          trackIdx.set((trackIdx() + 1) % SAMPLE_TRACKS.length);
          elapsed.set(0);
        }}
        onSeek={(s) => elapsed.set(s)}
        onOutputPress={() => props.onNotify?.("Audio output: Headphones")}
      />

      {/* Timer & Focus Row powered by nsh-ui InputGroup + Button */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          padding: 6,
          borderRadius: lucent.radii().card,
          borderCurve: "continuous",
          backgroundColor: p().card,
          borderWidth: 1,
          borderColor: p().line,
        }}
      >
        <InputGroup variant="unstyled" size="sm" style={{ flex: 1 }}>
          <InputGroupAddon align="inlineStart">
            <LucentIcon name="timer" size={14} color={p().faintForeground} />
          </InputGroupAddon>
          <Input
            accessibilityLabel="Timer duration"
            placeholder="Timer: 1h 30…"
            value={timerDraft()}
            onChange={({ value }) => timerDraft.set(value)}
            onSubmit={({ value }) => {
              if (value.trim()) {
                props.onNotify?.(`Timer started: ${value.trim()}`);
                timerDraft.set("");
              }
            }}
          />
        </InputGroup>
        <Button variant="secondary" size="xs" onPress={() => props.onNotify?.("Started 5 min timer")}>
          5 min
        </Button>
        <Button variant="secondary" size="xs" onPress={() => props.onNotify?.("Started 15 min timer")}>
          15 min
        </Button>
        <Button
          testID="focus-25-btn"
          variant="default"
          size="xs"
          onPress={() => {
            focusRunning.set(!focusRunning());
            props.onNotify?.(focusRunning() ? "Focus 25 session started" : "Focus paused");
          }}
        >
          <LucentIcon name="target" size={13} color={p().primaryForeground} />
          {focusRunning() ? "Focusing…" : "Focus 25"}
        </Button>
      </View>

      {/* Segmented Tabs powered by nsh-ui Tabs */}
      <Tabs
        value={tab()}
        onChange={({ value }) => tab.set(value as "stash" | "todo" | "notif")}
      >
        <TabsList accessibilityLabel="Home sections" size="sm">
          <TabsTrigger value="stash">Stash</TabsTrigger>
          <TabsTrigger value="todo" count={String(todos().filter((t) => !t.done).length)}>
            To do
          </TabsTrigger>
          <TabsTrigger value="notif" count={String(notifications().length)}>
            Notifications
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Dynamic Feed List */}
      <View style={{ gap: 4, minHeight: 156 }}>
        {tab() === "stash"
          ? stash().map((item) => (
              <CompactFeedRow
                icon={item.icon}
                title={item.title}
                subtitle={item.subtitle}
                timestamp={item.time}
                pinned={item.pinned}
                onPress={() => props.onNotify?.(`Copied: ${item.title}`)}
                onDismiss={() => stash.set(stash().filter((s) => s.id !== item.id))}
              />
            ))
          : tab() === "todo"
            ? todos().map((t) => (
                <View style={{ padding: 6 }}>
                  <Checkbox
                    checked={t.done}
                    onChange={({ checked }) =>
                      todos.set(
                        todos().map((row) => (row.id === t.id ? { ...row, done: checked } : row)),
                      )
                    }
                  >
                    {t.title}
                  </Checkbox>
                </View>
              ))
            : notifications().map((n) => (
                <CompactFeedRow
                  icon={n.icon}
                  title={n.title}
                  subtitle={n.subtitle}
                  timestamp={n.time}
                  onDismiss={() => notifications.set(notifications().filter((x) => x.id !== n.id))}
                />
              ))}
      </View>

      {/* Compact Desktop WeekCalendar & Agenda */}
      <WeekCalendar
        monthLabel="May 2026"
        days={WEEK_DAYS}
        selectedDay={selectedDay()}
        onSelectDay={(d) => selectedDay.set(d)}
      />

      <View style={{ gap: 5 }}>
        {(agenda()[selectedDay()] ?? []).map((ev) => (
          <AgendaRow
            time={ev.time}
            title={ev.title}
            location={ev.location}
            onDismiss={() => {
              const day = selectedDay();
              const cur = agenda();
              agenda.set({ ...cur, [day]: (cur[day] ?? []).filter((x) => x.id !== ev.id) });
            }}
          />
        ))}
      </View>

      <InputGroup size="sm">
        <InputGroupAddon align="inlineStart">
          <LucentIcon name="plus" size={14} color={p().faintForeground} />
        </InputGroupAddon>
        <Input
          testID="agenda-add-input"
          accessibilityLabel="Quick add agenda event"
          placeholder="Add to today: lunch 13:00"
          value={agendaDraft()}
          onChange={({ value }) => agendaDraft.set(value)}
          onSubmit={({ value }) => addAgenda(value)}
        />
      </InputGroup>
    </View>
  );
}
