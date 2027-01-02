# Tools v2: AP® Biology Population growth (brief and build notes)

Status: built 2026-12-24 on `claude/tools-last-two` (one of the last two tools never moved to tools v2). Plan:
`docs/tools-v2-plans/bio-population-growth.md`. Premium, unchanged.

## The one idea
**A population grows fast while there is room, then slows as it nears what its habitat can feed (K).** Three tabs, one
idea each: No limit (each rabbit adds the same, so growth speeds up), Carrying capacity (K as the fence of a meadow),
Fastest growth (dN/dt peaks at K/2 because it is rabbits × what each one adds).

## What is on screen
| Screen | Main control | Quiet controls | Way back |
| --- | --- | --- | --- |
| No limit | how many each rabbit adds (0.1 to 1 a year) | time bar, Watch it | the tabs |
| Carrying capacity | the fence, K 200 to 1,000 | time bar, Watch it, Hard winter (year 14, half die), Drought (from year 20, K halves), each adds, the starting number on the graph's axis | the tabs; the buttons switch off again |
| Fastest growth | the dot on the dN/dt curve | none; K and r stay as set on the other tabs | the tabs |
| Test yourself | Population problems, or Questions (the five questions and the mini FRQ, unchanged) | | Explore |

The meadow: one drawn rabbit for every 10; width linear in K, so crowding looks the same at every K; the grass thins as
N nears K. The young drawn on Fastest growth are the yearly gain / 10. The land, the animals and the graph are three
svgs so a hop never repaints the meadow; the rabbit is one cached picture.

## Test yourself depth (kind `pop`, `scripts/lib/apbio-tool-checks/population-growth.mjs` works every key by hand)
Five kinds, each over 1,900 different problems in 3,000 draws: logistic rate (N can be above K), births and deaths, the
peak, finding K from a measured dN/dt, and density dependent or independent read from data. The picture is the habitat
as 40 places, so the free share of K can be counted.

## Decisions made for the owner
- Sliders for the run length, the time step, the event years and the shares removed are gone from Explore; the events
  are two buttons with fixed years. The model still runs in steps of 0.1 year.
- Run one trial and Run a series are now two tables behind "?" (this run every two years; four growth rates).
- Flood and Hard frost became Hard winter; the change in K became Drought.

## Independent review and the plain sentence
Review 2026-12-24: BLOCK, every must fix done, recheck PASS the same day. 2027-01-01: the arrow pills under the picture became one or two
plain sentences (`cause.say`), as the owner asked on 2026-12-28. Owner's word to go live: 2027-01-01.
