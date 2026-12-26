This site has six themes and seven accent colors. No component knows which one is active, and there isn't a single `dark:` class in the code.

## Themes are just variables

Each theme is a class that sets the same list of raw values:

```css
.void {
  --surface-base: 150 10% 9%;
  --fg-base: 110 12% 89%;
  --accent: 84 66% 73%;
}
```

Tailwind v4 reads its design tokens from CSS, so I map those values once:

```css
@theme {
  --color-surface-base: hsl(var(--surface-base));
  --color-fg-base: hsl(var(--fg-base));
  --color-accent: hsl(var(--accent));
}
```

Now `bg-surface-base` and `text-accent` work everywhere, and switching theme means changing one class on `<html>`. Adding a seventh theme means one more block of variables.

## Accents sit on top

An accent overrides a single token, `--color-accent`, as an inline style on `<html>`. It points at another variable, such as `--color-sky-blue`, and each theme family defines its own version of that. The same accent is pastel on dark themes and darker on light ones, so it stays readable. Choosing "auto" removes the override and the theme's own accent comes back.

## Avoiding the flash

React loads after the first paint, so a saved accent would flash in late. A tiny inline script in `<head>` reads `localStorage` and applies it first. It checks the value against a pattern before using it, because anything can end up in storage.
