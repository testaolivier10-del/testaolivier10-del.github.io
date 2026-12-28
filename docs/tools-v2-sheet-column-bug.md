# The "?" sheet squeezes the stage on a small laptop (for the lead)

Found by the Plate Count Lab review, 2026-12-28. Not that tool's bug and not fixable from a tool, so it is
written up here instead of patched: the rule is that `tool-kit2` and `course/*` stay as they are.

## What happens

In **Test yourself**, opening "?" turns the layout into three columns. From `assets/course/tool-studio.css`:

```
@media (min-width:1000px){
  .ls-main{display:grid;grid-template-columns:minmax(0,1fr) 360px;grid-template-rows:minmax(0,1fr);gap:20px;padding:4px 24px 24px;}
  .ls-root.is-sheet .ls-main{grid-template-columns:minmax(0,1fr) 340px 380px;}       <-- here
}
```

The dock (340) and the sheet (380) are fixed, so the stage gets whatever is left:
`width − 48 (padding) − 40 (two gaps) − 720`. Measured in Chrome on the Plate Count Lab page:

| Viewport | Stage, "?" shut | Stage, "?" open |
| --- | --- | --- |
| 1000 | 572 | **192** |
| 1024 | 596 | **216** |
| 1100 | 672 | **292** |
| 1180 | 752 | **372** |
| 1280 | 852 | 472 |
| 1440 | 1012 | 632 |

At 1024 the picture is a 216 px sliver: on Plate Count Lab you see the bottle and two of the seven tubes, and
none of the plates the open question is about.

## Three corrections to how it was reported

The Plate Count Lab brief called this "at exactly 1024 px" and "the shared kit". It is none of those three:

1. It is **Explore that is safe, not the whole tool**. `assets/course/tool-kit2.css` already overrides Explore
   back to one column (`.ls-root.tk2[data-mode="explore"] .ls-main,...is-sheet .ls-main{grid-template-columns:minmax(0,1fr);}`),
   where the sheet overlays the stage instead. Only Test yourself keeps three columns.
2. It is **a band, 1000 px to about 1200 px**, not one width, and 1000 is the worst of it.
3. It is in **`assets/course/tool-studio.css`**, the std frame every tool uses, not in `tool-kit2.css`. So it
   reaches tools that never opted into kit2, and a change there needs a sweep across the courses, which is why
   the reviewer did not make it.

## Why it is not a one-line fix

Dropping the three-column rule below ~1200 is not enough on its own. In the same `min-width:1000px` block the
sheet is given desktop styles (`position:relative; height:100%`, no scrim, `transform:none`), so with no column
of its own it would be auto-placed into a second grid row and make the page taller instead of overlaying.

The shape of a fix that should work is the one Explore already uses: between 1000 and about 1200, keep the two
column grid and put the sheet in the stage's cell at its right, as `tool-kit2.css` does —

```
@media (min-width:1000px) and (max-width:1199.98px){
  .ls-root.is-sheet .ls-main{grid-template-columns:minmax(0,1fr) 340px;}
  .ls-root.is-sheet .ls-sheet{grid-column:1;grid-row:1;justify-self:end;align-self:stretch;width:min(520px,100%);z-index:6;
    box-shadow:0 2px 6px rgba(11,26,51,.08),0 24px 60px rgba(11,26,51,.22);}
  .ls-root.is-sheet .ls-stage{grid-column:1;grid-row:1;}
  .ls-root.is-sheet .ls-dock{grid-column:2;grid-row:1;}
}
```

untested beyond this one page, and it needs checking against `.ls-root.is-locked.is-sheet` (line 612 of the same
file) and against the tools that place things in the dock.

## Who it affects

Every tool on the std frame, in Test yourself, on a 1000 to 1200 px screen with "?" open. That is the common
small laptop, so it is worth a pass.
