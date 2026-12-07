# The design library

A catalogue of connections: joints, latches, fasteners, containers, grabs, motion and transmission.
One shelf per thing a connection does. Each row is a named connection, and a built row has a parametric
model. Browse it live at **https://moraineworks.com/library/**.

Built by Jacob Kunselman (Moraine Works) in a garage in Shell Lake, Wisconsin, with AI models doing the
drafting: Claude, Codex and Grok wrote and reviewed the entries and the geometry, and each model was
checked before it went on the site.

## Why it exists

The hard part of designing something is knowing the options exist. A catalogue turns "how do I attach
this" into "pick one of these."

## What is here

| | |
|---|---|
| `catalogue/rows.json` | Every row: 811 connections across 7 shelves, with its job, fields, model link and test status |
| `shelves/<shelf>/models/<slug>/*.scad` | The OpenSCAD source of 378 models. Parameters at the top, millimetres, no library needed |
| `shelves/<shelf>/models/<slug>/web/model.js` | The browser model the site shows for each of 484 entries (Three.js) |

| Shelf | Verb | Rows |
|---|---|---|
| joinery | hold still | 327 |
| latches | come apart on purpose | 136 |
| containment | keep in | 125 |
| fasteners | clamp | 116 |
| motion | move | 46 |
| grabs | grip | 36 |
| transmission | pass power | 25 |

## Read this before you build from it

- **1 of 811 rows has a measured physical result.** Every other row is untested: a design value, not a
  proven one, however complete its model looks. `test.status` in `rows.json` says which.
- A live model is a drawing that moves. It shows the mechanism. It says nothing about whether the printed
  or cut part works.
- Clearances marked UNVERIFIED in a `.scad` header are starting points. Print a coupon and measure.
- Names of traditional joints are given with a confidence mark where the name or its example was not verified.
- Bought parts are named by their standard, with a supplier part number in places as one known source.
  No supplier's CAD is in this repo.

## Using a model

```
openscad -o through-dovetail.stl shelves/joinery/models/through-dovetail/through-dovetail.scad
openscad -D STOCK=19.05 -D 'PART="tails"' -o tails.stl shelves/joinery/models/through-dovetail/through-dovetail.scad
```

Each file's header says what the part is, how it is loaded, how to print or cut it and what has not been
measured. The `web/model.js` files run on the site's own viewer, which is not in this repo yet.

## What is not here yet

The viewer runtime, the page builder, the review tools, the test coupons and the building assemblies
shown on the site. This first release is the catalogue and the models already public there.

## Contributing

Open an issue if a row is wrong, a name is misattributed, or you have a measured result for a coupon.
Measurements are the most useful thing you can send. Pull requests are not being merged yet.

## License

Code (`.scad`, `.js`): MIT, see `LICENSE`. The catalogue (`catalogue/rows.json`) and the prose in model
headers: Creative Commons Attribution 4.0, see `LICENSE-CATALOGUE`.
