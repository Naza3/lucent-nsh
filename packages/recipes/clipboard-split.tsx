import type { JSX, StyleProp, ViewStyle } from "nsh";
import { signal, Text, View } from "nsh";
import { GlassSurface } from "../core/glass-surface.tsx";
import { LucentIcon } from "../core/icons.tsx";
import { useLucent } from "../core/provider.tsx";
import { KeycapBar } from "../shell/keycap-bar.tsx";
import { LucentButton, LucentIconButton } from "../ui/button.tsx";
import { SearchBox } from "../ui/input.tsx";
import { ListItem, SegmentedControl } from "../ui/segmented-control.tsx";

export interface ClipItem {
  id: string;
  category: "text" | "picture" | "file";
  subtype?: "link" | "color";
  kept: boolean;
  title: string;
  subtitle: string;
  time: string;
  content: string;
  swatchHex?: string;
}

export interface ClipboardSplitProps {
  onPaste?: (item: ClipItem) => void;
  onNotify?: (message: string) => void;
  style?: StyleProp<ViewStyle>;
}

const INITIAL_CLIPS: readonly ClipItem[] = [
  {
    id: "c1",
    category: "text",
    kept: true,
    title: "Meet at the north entrance, 13:00",
    subtitle: "now",
    time: "now",
    content: "Meet at the north entrance, 13:00",
  },
  {
    id: "c2",
    category: "text",
    subtype: "link",
    kept: false,
    title: "rust-lang.org/learn",
    subtitle: "now",
    time: "now",
    content: "https://www.rust-lang.org/learn",
  },
  {
    id: "c3",
    category: "file",
    kept: false,
    title: "notepad.exe +1",
    subtitle: "2 min · Windows",
    time: "2 min",
    content: "C:\\Windows\\System32\\notepad.exe\nC:\\Windows\\win.ini",
  },
  {
    id: "c4",
    category: "text",
    subtype: "color",
    kept: false,
    title: "#2f7cf6",
    subtitle: "6 min",
    time: "6 min",
    content: "rgb(47, 124, 246) · hsl(217, 92%, 57%)",
    swatchHex: "#2f7cf6",
  },
  {
    id: "c5",
    category: "picture",
    kept: false,
    title: "Screenshot",
    subtitle: "1 min · 3840 × 2400",
    time: "1 min",
    content: "3840 × 2400 · PNG",
  },
];

/**
 * Smooth Clipboard History (`Win+V`) master-detail split recipe:
 * SearchBox + 4-way category SegmentedControl, Kept/Recent list with accent border selection,
 * right preview card with Paste/Copy/Open/Pin/Delete actions, and KeycapBar footer.
 */
export function ClipboardSplit(props: ClipboardSplitProps): JSX.Element {
  const lucent = useLucent();
  const p = () => lucent.palette();

  const items = signal<ClipItem[]>([...INITIAL_CLIPS]);
  const filter = signal<"all" | "picture" | "text" | "file">("all");
  const query = signal("");
  const selectedId = signal<string>("c2");

  const visible = () =>
    items().filter((c) => {
      const catOk = filter() === "all" || c.category === filter();
      const q = query().trim().toLowerCase();
      const qOk = !q || c.title.toLowerCase().includes(q) || c.content.toLowerCase().includes(q);
      return catOk && qOk;
    });

  const selected = () => visible().find((c) => c.id === selectedId()) ?? visible()[0] ?? null;

  return (
    <GlassSurface
      testID="clipboard-split"
      surfaceRole="floating"
      radius="panel"
      padding={lucent.spacing.panelPad}
      style={[{ width: 740, maxWidth: "100%", gap: 14 }, props.style]}
    >
      {/* Top Search & Filter Bar */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <SearchBox
          placeholder="Search what you copied"
          value={query()}
          onChange={(e) => query.set(e.value)}
          height={38}
          containerStyle={{ flex: 1 }}
        />
        <SegmentedControl
          compact
          value={filter()}
          onChange={(v) => filter.set(v)}
          items={[
            { value: "all", label: "All" },
            { value: "picture", label: "Pictures" },
            { value: "text", label: "Texts" },
            { value: "file", label: "Files" },
          ]}
        />
      </View>

      {/* Split Master-Detail */}
      <View style={{ flexDirection: "row", gap: 14, minHeight: 320 }}>
        {/* Left List */}
        <View style={{ flex: 1, gap: 4 }}>
          {visible().map((item) => (
            <ListItem
              testID={`clip-row-${item.id}`}
              title={item.title}
              subtitle={item.subtitle}
              icon={
                item.subtype === "link"
                  ? "link"
                  : item.category === "picture"
                    ? "image"
                    : item.category === "file"
                      ? "copy"
                      : undefined
              }
              leading={
                item.swatchHex ? (
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      backgroundColor: item.swatchHex,
                    }}
                  />
                ) : undefined
              }
              pinned={item.kept}
              selected={selected()?.id === item.id}
              onPress={() => selectedId.set(item.id)}
            />
          ))}
        </View>

        {/* Right Preview Card */}
        <View
          style={{
            flex: 1.08,
            borderRadius: 16,
            borderCurve: "continuous",
            backgroundColor: p().card,
            borderWidth: 1,
            borderColor: p().line,
            padding: 18,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {selected() ? (
            <View style={{ flex: 1, width: "100%", alignItems: "center", justifyContent: "center", gap: 10 }}>
              {selected()!.swatchHex ? (
                <View
                  style={{
                    width: 84,
                    height: 84,
                    borderRadius: 20,
                    backgroundColor: selected()!.swatchHex,
                  }}
                />
              ) : (
                <View
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    backgroundColor: p().well,
                    borderWidth: 1,
                    borderColor: p().line,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <LucentIcon
                    name={selected()!.subtype === "link" ? "link" : selected()!.category === "picture" ? "image" : "copy"}
                    size={22}
                    color={p().mutedForeground}
                  />
                </View>
              )}
              <Text style={{ fontSize: 16, fontWeight: "600", color: p().foreground }}>
                {selected()!.title}
              </Text>
              <Text
                style={{
                  fontSize: 12.5,
                  color: selected()!.subtype === "link" ? p().primaryBright : p().mutedForeground,
                }}
              >
                {selected()!.content}
              </Text>
            </View>
          ) : (
            <Text style={{ color: p().faintForeground }}>No matching items</Text>
          )}

          {selected() ? (
            <View style={{ width: "100%", alignItems: "center", gap: 10 }}>
              <Text style={{ fontSize: 11.5, color: p().faintForeground }}>{selected()!.time}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <LucentButton
                  testID="clip-paste-btn"
                  variant="primary"
                  pill
                  label="Paste"
                  style={{ minWidth: 148 }}
                  onPress={() => {
                    const cur = selected()!;
                    props.onPaste?.(cur);
                    props.onNotify?.(`Pasted: ${cur.title}`);
                  }}
                />
                <LucentIconButton
                  icon="copy"
                  accessibilityLabel="Only copy"
                  onPress={() => props.onNotify?.(`Copied: ${selected()!.title}`)}
                />
                <LucentIconButton
                  icon="globe"
                  accessibilityLabel="Open item"
                  onPress={() => props.onNotify?.(`Opened: ${selected()!.title}`)}
                />
                <LucentIconButton
                  icon="pin"
                  active={selected()!.kept}
                  accessibilityLabel="Pin item"
                  onPress={() => {
                    const cur = selected()!;
                    items.set(items().map((x) => (x.id === cur.id ? { ...x, kept: !x.kept } : x)));
                  }}
                />
                <LucentIconButton
                  icon="trash"
                  accessibilityLabel="Delete item"
                  onPress={() => {
                    const cur = selected()!;
                    items.set(items().filter((x) => x.id !== cur.id));
                  }}
                />
              </View>
            </View>
          ) : null}
        </View>
      </View>

      <KeycapBar
        hints={[
          { keys: "Enter", label: "Paste" },
          { keys: "Ctrl + Enter", label: "Only copy" },
          { keys: "Ctrl + P", label: "Keep" },
          { keys: "Del", label: "Delete" },
          { keys: "Esc", label: "Close" },
        ]}
        trailing={`${items().length} items`}
      />
    </GlassSurface>
  );
}
