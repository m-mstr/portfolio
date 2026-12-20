# Font sources

Both fonts are licensed under the SIL Open Font License 1.1. Each license is
kept next to its font files, as the license requires.

## Adwaita Sans

- File: `AdwaitaSans-Latin.woff2` (variable font, weights 100–900)
- Source: GNOME `adwaita-fonts` release 51.0,
  https://gitlab.gnome.org/GNOME/adwaita-fonts/-/releases/51.0
- Original file: `sans/AdwaitaSans-Regular.ttf`, SHA-256
  `8381c33b9a44f066f2b99dba3d416a2342891e28c956a35dfd8d16ee2987e6d4`
- License: `AdwaitaSans-OFL.txt` (no Reserved Font Names)
- Changes: GNOME only publishes `.ttf` files, so this file was converted to
  WOFF2 and reduced to Latin characters with fontTools 4.69.1. Glyph shapes are
  unchanged.

```sh
python3 -m fontTools.subset AdwaitaSans-Regular.ttf \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD" \
  --layout-features='*' --flavor=woff2 --output-file=AdwaitaSans-Latin.woff2
```

Result SHA-256:
`f6f76487b714a0edaa2f1956cbc25a3dbc82594d11ea11f09c1e1a98aa9fd23d`

## JetBrains Mono

- Files: `JetBrainsMono-Regular.woff2`, `JetBrainsMono-Bold.woff2`
- Source: `JetBrainsMono-2.304.zip` (`fonts/webfonts/`) from release v2.304,
  https://github.com/JetBrains/JetBrainsMono/releases/tag/v2.304
- Archive SHA-256:
  `6f6376c6ed2960ea8a963cd7387ec9d76e3f629125bc33d1fdcd7eb7012f7bbf`
- File SHA-256:
  - Regular:
    `a9cb1cd82332b23a47e3a1239d25d13c86d16c4220695e34b243effa999f45f2`
  - Bold:
    `c503cc5ec5f8b2c7666b7ecda1adf44bd45f2e6579b2eba0fc292150416588a2`
- License: `JetBrainsMono-OFL.txt`
- Changes: none. The files are used exactly as published.
