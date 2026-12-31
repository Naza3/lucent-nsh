import type { JSX, StyleProp, ViewStyle } from "nsh";
import { signal, Text, View } from "nsh";
import { LucentIcon, type LucentIconName } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";
import { MediaCard, type MediaTrack } from "../shell/media-card.tsx";
import { PillChip, LucentButton, LucentIconButton } from "../ui/button.tsx";
import { AgendaRow, WeekCalendar, type WeekDayCell } from "../ui/calendar.tsx";
import { LucentCheckbox } from "../ui/controls.tsx";
import { QuickAddInput, LucentInput } from "../ui/input.tsx";
import { ListItem, SegmentedControl } from "../ui/segmented-control.tsx";

export interface StashEntry {
  id: string;
  icon: LucentIconName;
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

/**
 * Smooth Home Hub recipe: Greeting + Big Clock, MediaCard, Focus/Timer row,
 * 3-segment Stash/To-do/Notifications list, WeekCalendar, Agenda list, and QuickAdd input.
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
    <View style={[{ gap: 8 }, props.style]}>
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
          <LucentIconButton
            icon={lucent.mode() === "dark" ? "sun" : "moon"}
            accessibilityLabel="Toggle color theme"
            onPress={() => lucent.toggleMode()}
          />
        </View>
      </View>

      {/* Media Card */}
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

      {/* Timer & Focus Row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          padding: 6,
          paddingLeft: 10,
          borderRadius: lucent.radii().card,
          borderCurve: "continuous",
          backgroundColor: p().card,
          borderWidth: 1,
          borderColor: p().line,
        }}
      >
        <LucentInput
          leadingIcon="timer"
          placeholder="Timer: 1h 30…"
          value={timerDraft()}
          onChange={(e) => timerDraft.set(e.value)}
          onSubmit={(e) => {
            if (e.text.trim()) {
              props.onNotify?.(`Timer started: ${e.text.trim()}`);
              timerDraft.set("");
            }
          }}
          height={30}
          containerStyle={{
            flex: 1,
            backgroundColor: "transparent",
            borderWidth: 0,
            paddingLeft: 2,
            paddingRight: 2,
          }}
        />
        <PillChip label="5 min" onPress={() => props.onNotify?.("Started 5 min timer")} />
        <PillChip label="15 min" onPress={() => props.onNotify?.("Started 15 min timer")} />
        <LucentButton
          testID="focus-25-btn"
          variant="primary"
          size="sm"
          pill
          icon="target"
          label={focusRunning() ? "Focusing…" : "Focus 25"}
          onPress={() => {
            focusRunning.set(!focusRunning());
            props.onNotify?.(focusRunning() ? "Focus 25 session started" : "Focus paused");
          }}
        />
      </View>

      {/* Segmented Control */}
      <SegmentedControl
        value={tab()}
        onChange={(v) => tab.set(v)}
        items={[
          { value: "stash", label: "Stash" },
          { value: "todo", label: "To do", count: todos().filter((t) => !t.done).length },
          { value: "notif", label: "Notifications", count: notifications().length },
        ]}
      />

      {/* Dynamic List */}
      <View style={{ gap: 3, minHeight: 160 }}>
        {tab() === "stash"
          ? stash().map((item) => (
              <ListItem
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
                <LucentCheckbox
                  checked={t.done}
                  label={t.title}
                  description={t.subtitle}
                  onChange={(e) =>
                    todos.set(todos().map((row) => (row.id === t.id ? { ...row, done: e.checked } : row)))
                  }
                />
              ))
            : notifications().map((n) => (
                <ListItem
                  icon={n.icon}
                  title={n.title}
                  subtitle={n.subtitle}
                  timestamp={n.time}
                  onDismiss={() => notifications.set(notifications().filter((x) => x.id !== n.id))}
                />
              ))}
      </View>

      {/* Calendar & Agenda */}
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

      <QuickAddInput
        testID="agenda-add-input"
        placeholder="Add to today: lunch 13:00"
        value={agendaDraft()}
        onChange={(e) => agendaDraft.set(e.value)}
        onSubmit={(e) => addAgenda(e.text)}
      />
    </View>
  );
}
