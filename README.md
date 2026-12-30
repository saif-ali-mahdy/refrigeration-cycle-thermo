# Refrigeration cycle

A working R-134a refrigeration cycle that I built by hand for my thermodynamics class at the University of Baghdad. It is now in the thermodynamics lab.

**Website:** https://saif-ali-mahdy.github.io/refrigeration-cycle-thermo/

![The machine running, with frost on the evaporator](media/share.jpg)

## How to change the website

### Change the text

1. Open https://saif-ali-mahdy.github.io/refrigeration-cycle-thermo/?edit
2. Click any text and change it.
3. Press **Download index.html**.
4. In this project, press **Add file**, then **Upload files**, drop the new `index.html` in, and press **Commit changes**.

The site updates after one or two minutes.

### Change a photo or the video

Give the new file exactly the same name as the old one, then upload it inside the `media` folder.

| File in `media` | Where it shows | Shape |
|---|---|---|
| `hero.webp` and `hero-small.webp` | Top of the page | 4:3, wide |
| `close-up.webp` | Header of How a refrigerator works | wide |
| `machine.webp` | The same cycle on my board | 1700 × 1962 |
| `part-*.webp` | The four parts that light up, cut from `machine.webp` | same shape as `machine.webp` |
| `label.webp` | Compressor label | wide |
| `capillary.webp` | The frost kept melting | almost square |
| `filter.webp` | The gas was leaking | wide |
| `frost-1.webp`, `frost-2.webp`, `frost-3.webp` | Then it turned white: copper, white, thick | 4:3, wide |
| `frost-video.mp4` | Touching it | 2:3, tall |
| `frost-video.webp` | Still picture before the video plays | 2:3, tall |
| `suction-frost.webp` | My machine | almost square |
| `coil-shadow.webp` | Behind What I learned | any |
| `machine-frost.webp` | Where it is now | almost square |
| `coil-side.webp` | Behind Contact | wide |
| `share.jpg` | Picture shown when the link is shared | 1200 px wide |

If you change `machine.webp`, the four `part-*.webp` files have to be cut again from the new photo. The handwritten names on the photos are placed by hand too.

## The calculation

`calculations/cycle.py` has every number on the page. It needs Python:

```
pip install CoolProp numpy
python calculations/cycle.py
```

These are calculated values for the ideal cycle, not lab readings. The inputs are at the top of the file.

## Files

- `index.html` has all the text
- `style.css` has the design
- `main.js` runs the sliders, the drawing and the diagrams
- `edit.js` is the edit mode
