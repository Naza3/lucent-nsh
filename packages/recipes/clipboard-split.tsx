import type { JSX, StyleProp, ViewStyle } from "nsh";
import { platform, signal, Text, View } from "nsh";
import {
  Button,
  Input,
  InputGroup,
  InputGroupAddon,
  Tabs,
  TabsList,
  TabsTrigger,
} from "nsh-ui";
import { GlassSurface } from "../glass/glass-surface.tsx";
import { LucentIcon } from "../glass/icons.tsx";
import { useLucent } from "../glass/provider.tsx";
import { KeycapBar } from "../shell/keycap-bar.tsx";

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
 * Lucent Clipboard History (`Win+V`) master-detail split recipe:
 * `nsh-ui` `InputGroup` + `Tabs` + `Button` inside a `<GlassSurface>` paired with `<KeycapBar>`.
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
        <InputGroup size="md" style={{ flex: 1 }}>
          <InputGroupAddon align="inlineStart">
            <LucentIcon name="search" size={14} color={p().faintForeground} />
          </InputGroupAddon>
          <Input
            accessibilityLabel="Search clipboard history"
            placeholder="Search what you copied"
            value={query()}
            onChange={({ value }) => query.set(value)}
          />
        </InputGroup>

        <Tabs
          value={filter()}
          onChange={({ value }) => filter.set(value as "all" | "picture" | "text" | "file")}
        >
          <TabsList accessibilityLabel="Clipboard category" size="sm">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="picture">Pictures</TabsTrigger>
            <TabsTrigger value="text">Texts</TabsTrigger>
            <TabsTrigger value="file">Files</TabsTrigger>
          </TabsList>
        </Tabs>
      </View>

      {/* Split Master-Detail */}
      <View style={{ flexDirection: "row", gap: 14, minHeight: 320 }}>
        {/* Left List */}
        <View style={{ flex: 1, gap: 4 }}>
          {visible().map((item) => {
            const isSelected = () => selected()?.id === item.id;
            return (
              <View
                testID={`clip-row-${item.id}`}
                role="button"
                onPress={() => selectedId.set(item.id)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingTop: 7,
                  paddingBottom: 7,
                  paddingLeft: 8,
                  paddingRight: 8,
                  borderRadius: 11,
                  borderCurve: "continuous",
                  backgroundColor: isSelected() ? p().card : "transparent",
                  borderWidth: 1.5,
                  borderColor: isSelected() ? p().primary : "transparent",
                }}
                hoverStyle={platform.desktop ? { backgroundColor: p().card } : undefined}
                focusVisibleStyle={{ outlineWidth: 2, outlineColor: p().ring }}
              >
                {item.swatchHex ? (
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      backgroundColor: item.swatchHex,
                    }}
                  />
                ) : (
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: lucent.radii().badge,
                      borderCurve: "continuous",
                      backgroundColor: p().card,
                      borderWidth: 1,
                      borderColor: p().line,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <LucentIcon
                      name={
                        item.subtype === "link"
                          ? "link"
                          : item.category === "picture"
                            ? "image"
                            : "copy"
                      }
                      size={15}
                      color={p().mutedForeground}
                    />
                  </View>
                )}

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
                    {item.title}
                  </Text>
                  <Text
                    style={{
                      fontSize: 11.5,
                      color: p().faintForeground,
                      numberOfLines: 1,
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.subtitle}
                  </Text>
                </View>

                {item.kept ? <LucentIcon name="pin" size={12} color={p().primaryBright} /> : null}
              </View>
            );
          })}
        </View>

        {/* Right Preview Card (nested GlassSurface auto-downgrades to crisp inner surface!) */}
        <GlassSurface
          radius="card"
          padding={18}
          style={{
            flex: 1.08,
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
                    name={
                      selected()!.subtype === "link"
                        ? "link"
                        : selected()!.category === "picture"
                          ? "image"
                          : "copy"
                    }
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
                <Button
                  testID="clip-paste-btn"
                  variant="default"
                  style={{ minWidth: 148 }}
                  onPress={() => {
                    const cur = selected()!;
                    props.onPaste?.(cur);
                    props.onNotify?.(`Pasted: ${cur.title}`);
                  }}
                >
                  Paste
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  icon="copy"
                  accessibilityLabel="Only copy"
                  onPress={() => props.onNotify?.(`Copied: ${selected()!.title}`)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  accessibilityLabel="Open item"
                  onPress={() => props.onNotify?.(`Opened: ${selected()!.title}`)}
                >
                  <LucentIcon name="globe" size={14} color={p().mutedForeground} />
                </Button>
                <Button
                  variant={selected()!.kept ? "secondary" : "ghost"}
                  size="sm"
                  iconOnly
                  selected={selected()!.kept}
                  accessibilityLabel="Pin item"
                  onPress={() => {
                    const cur = selected()!;
                    items.set(items().map((x) => (x.id === cur.id ? { ...x, kept: !x.kept } : x)));
                  }}
                >
                  <LucentIcon
                    name="pin"
                    size={14}
                    color={selected()!.kept ? p().primaryBright : p().mutedForeground}
                  />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  icon="trash-2"
                  accessibilityLabel="Delete item"
                  onPress={() => {
                    const cur = selected()!;
                    items.set(items().filter((x) => x.id !== cur.id));
                  }}
                />
              </View>
            </View>
          ) : null}
        </GlassSurface>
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
