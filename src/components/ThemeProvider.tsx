import { useContent } from "@/lib/content";
import { themeToCss } from "@/lib/theme";

/** Injects the admin-editable theme tokens as CSS variables for the whole site. */
export function ThemeStyle() {
  const theme = useContent().theme;
  return <style dangerouslySetInnerHTML={{ __html: `:root{${themeToCss(theme.tokens)}}` }} />;
}
