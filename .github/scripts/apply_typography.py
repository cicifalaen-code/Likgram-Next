from pathlib import Path

android = Path("TMessagesProj/src/main/java/org/telegram/messenger/AndroidUtilities.java")
s = android.read_text()
start = s.index("                    Typeface t;")
end = s.index("                    typefaceCache.put(assetPath, t);", start)
replacement = """                    Typeface t;
                    if (TYPEFACE_ROBOTO_MONO.equals(assetPath)) {
                        t = Typeface.MONOSPACE;
                    } else {
                        String lower = assetPath.toLowerCase(java.util.Locale.ROOT);
                        int weight = 400;
                        if (lower.contains("rextrabold") || lower.contains("extrabold")) weight = 800;
                        else if (lower.contains("bold") || lower.contains("rbold")) weight = 700;
                        else if (lower.contains("medium")) weight = 500;
                        boolean italic = lower.contains("italic");
                        if (Build.VERSION.SDK_INT >= 26) {
                            Typeface.Builder builder = new Typeface.Builder(ApplicationLoader.applicationContext.getAssets(), "fonts/likgram_inter.ttf");
                            builder.setWeight(weight);
                            builder.setItalic(italic);
                            t = builder.build();
                        } else {
                            t = Typeface.createFromAsset(ApplicationLoader.applicationContext.getAssets(), "fonts/likgram_inter.ttf");
                            t = Typeface.create(t, italic ? (weight >= 700 ? Typeface.BOLD_ITALIC : Typeface.ITALIC) : (weight >= 700 ? Typeface.BOLD : Typeface.NORMAL));
                        }
                    }
"""
s = s[:start] + replacement + s[end:]
android.write_text(s)

print("Inter typeface applied (chat input keeps the native per-element glass)")
