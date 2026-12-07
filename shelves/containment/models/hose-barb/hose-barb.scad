// C5-03 single-shank hose barb: barb body, stretched hose and clamp band. mm. 2026-10-18.
// Load: pressure inside the hose pushes it off toward +z (the tip); the steep rootward face of each ridge and
// the clamped rear land resist. The hose wall is the seal: it is stretched over the ridge crests and squeezed on
// the land, which cuts the wet-lumen -> tip -> root leak path.
// Library: BOSL2 for sort()/deduplicate() of the hose's section levels; the solids are rotate_extrude.
// MEASURED: nothing. The 3/4 in hose (19.05 ID), its 2.6 wall and the 0.3 mm diametral interference are
// choices (INDEX C5-03); CLR 0.2 free shank gap is UNVERIFIED; retention force and pressure are untested.
// Geometry is the page's derive() (web/model.js, 2026-09-24). Departures: POSE = 1 - Close (0 = hose on and
// clamped, 0..0.4 opens the clamp, 0.4..1 pulls the hose off); hose and clamp are bought envelopes drawn DRAW_CLR
// clear of what they touch (SOLID-SPEC); the leak-path route is an annotation and is not drawn here.
// The hose is elastic: its section follows the ridges and keeps its annular area, so its SHAPE is a function of
// POSE. BARBS is the page's `ridges`; hose_barb_body() takes every profile number as an argument so another
// fitting (joinery A5-22, three barbs) can `use` it.
// Printing (W06, 0.6 nozzle, 4 x 0.65 roads = 2.6 wall): the body stands on its root, tip up, bore vertical.
// Each ridge's rootward face rises 1 mm over 0.35 mm radial (19 deg from vertical): no ledge, no support.
include <BOSL2/std.scad>
HOSE_ID = 19.05;       // mm free hose bore (3/4 in, a choice)
HOSE_WALL = 2.6;       // mm free hose wall
INTERFERENCE = 0.3;    // mm diametral, crest over free hose bore; a coupon trial
CLR = 0.2;             // mm free shank gap per face, closed by the clamp; UNVERIFIED
WALL = 2.6;            // mm printed body wall at the shank (4 x 0.65 roads)
LENGTH = 30;           // mm body, root face to tip
ROOT_R = 12.3;         // mm root flange radius
ROOT_H = 3;            // mm root flange height
BARBS = 3;             // ridges (the page's `ridges`)
PITCH = 6;             // mm ridge pitch
RIDGE_START = 10;      // mm first ridge's rootward face
RISE = 1;              // mm axial length of each steep rootward face
TIP_RELIEF = 0.5;      // mm radial taper over the last 2 mm
CLAMP_Z = 4;           // mm clamp land starts
CLAMP_W = 4;           // mm clamp band width
BAND = 2;              // mm clamp band radial thickness
GRIP = 4;              // mm screw-housing envelope on the band
HOSE_L = 34;           // mm hose length drawn
LIFT = 32;             // mm hose travel to clear the tip
DRAW_CLR = 0.05;       // mm bought envelopes held off what they touch
PART = "all";          // body | hose | clamp | all | none
POSE = 0;              // 0 = hose on and clamped -> 0.4 clamp open -> 1 hose off
FACETS = 96;
EPS = 0.01;

function _win(s, a, b) = max(0, min(1, (s - a)/(b - a)));
function _at(q, z) = let(i = [for (k = [1:len(q) - 1]) if (z <= q[k][1]) k])
    len(i) == 0 ? q[len(q) - 1][0] :
    let(a = q[i[0] - 1], b = q[i[0]]) a[1] == b[1] ? b[0] : a[0] + (b[0] - a[0])*(z - a[1])/(b[1] - a[1]);
// The outside of the barb from the root flange's top to the tip, as [r, z].
function hose_barb_outer(shank, peak, root_h, ridge_start, barbs, pitch, rise, tip_relief, length) = concat(
    [[shank, root_h], [shank, ridge_start]],
    [for (i = [0:barbs - 1], p = [[peak, ridge_start + i*pitch + rise], [shank, ridge_start + (i + 1)*pitch]]) p],
    [[shank - tip_relief, length]]);

// The printed body: a revolved section with a straight through bore (no internal ledge).
module hose_barb_body(bore_r, shank, peak, root_r, root_h, ridge_start, barbs, pitch, rise, tip_relief, length) {
    rotate_extrude() polygon(concat([[bore_r, 0], [root_r, 0], [root_r, root_h]],
        hose_barb_outer(shank, peak, root_h, ridge_start, barbs, pitch, rise, tip_relief, length),
        [[bore_r, length]]));
}

module hose_barb(hose_id=HOSE_ID, hose_wall=HOSE_WALL, interference=INTERFERENCE, clr=CLR, wall=WALL,
        length=LENGTH, root_r=ROOT_R, root_h=ROOT_H, barbs=BARBS, pitch=PITCH, ridge_start=RIDGE_START,
        rise=RISE, tip_relief=TIP_RELIEF, clamp_z=CLAMP_Z, clamp_w=CLAMP_W, band=BAND, grip=GRIP,
        hose_l=HOSE_L, lift=LIFT, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    s = 1 - POSE;                                   // the page's Close
    t = _win(s, 0.6, 1);                            // clamp closure
    slide = 1 - _win(s, 0, 0.6);                    // hose withdrawal, 0 = home
    free = hose_id/2;  shank = free - clr;  bore_r = shank - wall;  peak = free + interference/2;
    outer = hose_barb_outer(shank, peak, root_h, ridge_start, barbs, pitch, rise, tip_relief, length);
    last = ridge_start + (barbs - 1)*pitch;
    assert(POSE >= 0 && POSE <= 1);
    assert(ridge_start + barbs*pitch <= length - 1, "ridges run past the tip relief");
    assert(clamp_z >= root_h && clamp_z + clamp_w < ridge_start, "clamp land must sit between flange and first ridge");
    assert(wall - tip_relief >= 3*0.6, "tip wall under three 0.6 roads");
    area = (free + hose_wall)^2 - free^2;            // hose section, conserved as it stretches
    bottom = root_h + draw_clr + lift*slide;  top = bottom + hose_l;
    w = function(z) z < root_h || z > ridge_start ? 0 : z < clamp_z ? (z - root_h)/(clamp_z - root_h) :
        z <= clamp_z + clamp_w ? 1 : (ridge_start - z)/(ridge_start - clamp_z - clamp_w);
    // Hose bore at z: the clamp squeezes the free bore down; where the barb is fatter the hose rides on it.
    lo = function(z) free - clr*t*w(z);
    hi = function(z) z >= root_h && z <= length ? _at(outer, z) + draw_clr : -1;
    inner = function(z) max(lo(z), hi(z));
    // Exact section: every breakpoint of both pieces, then every crossing between them.
    base = deduplicate(sort([for (z = concat([bottom, top, root_h, clamp_z, clamp_z + clamp_w, ridge_start, length],
        [for (q = outer) q[1]])) if (z >= bottom - 1e-9 && z <= top + 1e-9) z]), eps=1e-6);
    // Both pieces are linear between base levels (sampled just inside, off the steps at root_h and length).
    cross = [for (k = [0:len(base) - 2]) let(za = base[k], zb = base[k + 1])
        if (zb - za > 1e-6) let(f0 = hi(za + 1e-7) - lo(za + 1e-7), f1 = hi(zb - 1e-7) - lo(zb - 1e-7))
        if (f0*f1 < 0) za + (zb - za)*f0/(f0 - f1)];
    levels = deduplicate(sort(concat(base, cross)), eps=1e-6);
    ins = [for (z = levels) [inner(z), z]];
    outs = [for (q = ins) [sqrt(q[0]^2 + area), q[1]]];
    land = max(free - clr*t, shank + draw_clr);
    clamp_in = sqrt(land^2 + area) + clr*(1 - t) + draw_clr;
    clamp_z0 = clamp_z + lift*slide;

    if (PART == "body" || PART == "all")
        hose_barb_body(bore_r, shank, peak, root_r, root_h, ridge_start, barbs, pitch, rise, tip_relief, length);
    if (PART == "hose" || PART == "all")
        rotate_extrude() polygon(concat(outs, [for (i = [len(ins) - 1:-1:0]) ins[i]]));
    if (PART == "clamp" || PART == "all") up(clamp_z0) {
        rotate_extrude() polygon([[clamp_in, 0], [clamp_in + band, 0], [clamp_in + band, clamp_w], [clamp_in, clamp_w]]);
        translate([clamp_in + band/2, 0, 0]) cube([grip, grip, clamp_w]);
    }

    // Body volume by hand: the revolved section as a sum of frustums under each edge.
    sec = concat([[bore_r, 0], [root_r, 0], [root_r, root_h]], outer, [[bore_r, length]]);
    v_body = abs(PI/3*sum([for (i = [0:len(sec) - 1]) let(a = sec[i], b = sec[(i + 1) % len(sec)])
        (b[1] - a[1])*(a[0]^2 + a[0]*b[0] + b[0]^2)]));
    cut_z = last + rise + (peak - free)*(pitch - rise)/(peak - shank);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"hose\",\"clamp\"],",
        "\"bear\":[[\"body\",\"hose\"],[\"hose\",\"clamp\"]],\"moves\":[\"hose\",\"clamp\"],\"stays\":[\"body\"],",
        "\"print\":{\"body\":\"+z\"},\"bought\":[\"hose\",\"clamp\"],\"clr\":", clr, ",",
        "\"analytic\":{\"body\":", v_body, "}}"));
    if (EMIT) echo("DERIVED", str("hose_id=", hose_id, " shank_d=", 2*shank, " crest_d=", 2*peak, " bore_d=", 2*bore_r,
        " stretch_pct=", 100*(peak/free - 1), " takeup_pct=", 100*clr*t/free, " interference=", interference,
        " min_wall=", wall - tip_relief, " roads_on_0.65=", (wall - tip_relief)/0.65, " barbs=", barbs,
        " leak_cut_z=", cut_z, " contact_bands=", barbs + 1, " clamp_closed=", t, " hose_travel=", lift*slide,
        " fit_verified=0 pressure_tested=0"));
}
hose_barb(EMIT=true);
