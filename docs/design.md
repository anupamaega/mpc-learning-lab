# Design notes for the quadratic lesson

The first screen should help a student answer one question. Where does the parabola meet the horizontal axis? Keep the equation, graph and answer controls in view together whenever space allows.

## Three print references

These observations come from static pages on Are.na. Interaction and motion are decisions for the web version. The app uses original graphics.

### Josef Müller-Brockmann, [Grid Systems in Graphic Design](https://attachments.are.na/44117286/e495c4a8b4a91b2dcbcb2e052aab8751.pdf?1772579837=#page=8)

On printed page 12, the English and German running heads align with two nearly equal columns. The eye travels through a generous gap before both paragraphs start at the same height. Dark, compact sans serif type, flush left edges and the unprinted gutter organize the white page without illustrations or boxes.

**Application.** Align the plot and the exercise along a common top edge. Give the graph more room, keeping a clear gutter. Switching languages should leave the graph and the student's answer in place.

### Bruno Munari, [Design as Art](https://attachments.are.na/4114860/5ce4e4659fc9e3e5936c79ffa9e95f4d.pdf?1555707211=#page=1)

The cover puts two tightly spaced lines of bold sans serif lettering at the upper left and a small orange emblem at the right. A wide band of white separates these elements from a four-by-four field of black drawings. Consistent spacing lets the reader compare the varied shapes and stroke weights.

**Application.** Give the lesson title a strong left edge and keep the language control small at the opposite edge. Preserve the size and style of the axes, grid and point labels as a student moves through examples.

### Eugenia Cheng, [Is Maths Real?](https://attachments.are.na/22938126/edd2b8f5ffb4367dbcb197cdf29d2c2e.pdf?1691010502=#page=1)

On the cover, heavy geometric capitals occupy the middle of a warm white page. Loose letter spacing leaves room for fine cyan, orange, pink, green and yellow marks. Dashed lines follow diagonals and arrows measure individual letterforms. A quieter orange subtitle sits beneath the diagram.

**Application.** Attach each annotation to the feature it explains. Use a solid curve, distinct intercept markers and a dashed guide where it clarifies symmetry. Keep visual cues legible in monochrome by pairing color with geometry or text.

## Layout and interaction targets

- Constrain the page to about 1,180 px. Use a slim masthead, a 60/40 split between plot and exercise, and a 32 px gutter. Base smaller gaps on 8, 16 and 24 px. Separate sections with thin rules.
- Use 42–52 px bold sans serif for the desktop title, 32 px for display math, 16 px text at 1.55 line height and 12–13 px tabular labels. Allow Telugu marks and long labels to wrap without clipping. Keep mathematical expressions left to right.
- Start with warm paper `#faf9f4`, ink `#192322`, a white plotting surface, cobalt `#234db6` for the curve and burnt orange `#b23e16` for key points. Grid lines should recede behind axis labels and the 3 px curve.
- Below about 780 px stack the exercise and plot, keeping the equation close to the control it affects. Use 16 px side margins. At narrow widths reduce tick density before shrinking labels.
- Use short, visible feedback beside the answer and announce the result politely. Preserve the attempted answer when giving a hint. Differentiate an empty field, an invalid number and a valid but incorrect value. Mark a repeated root once on the curve.
- Reserve the plot's space while data loads. If a deck is unavailable, offer a retry and leave independent exploration usable. Avoid animated transitions that delay mathematical feedback.

## Coefficient control

The [shadcn/ui Slider documentation](https://ui.shadcn.com/docs/components/radix/slider) and [registry source](https://ui.shadcn.com/r/styles/new-york-v4/slider.json) use a root, track, filled range and one thumb for each value. A single coefficient needs one thumb, an explicit numeric value and a persistent label. A native range input can supply keyboard behavior while CSS reproduces the track and thumb treatment.

Aim for a 6 px track, a 16 px white thumb with a contrasting border, a clear focus halo and at least 44 px of interactive height. Verify arrow keys, Home and End, pointer movement, touch and visible focus. Confirm that every change updates both the printed coefficient and the graph.
