// L2-09 mushroom-head dual lock (3M Dual Lock SJ3550/3560), a macro teaching pair, not the product. mm. 2026-10-20.
// Two parts: tray (rimmed plate, NX x NY stalks with heads, one body) and strip (backing, (NX-1) x (NY-1) heads
// hanging down, offset half a pitch both ways). Load: +-Z tension; each strip head's flat top face bears on the
// flat undersides of the four tray heads around it. The taper on each head's tip is the press-on lead-in.
// Geometry, the peel and the flex stand-in are web/model.js's derive() and pieces(), 2026-10-18. No library.
// POSE = peel (0 pressed home): the front XF runs +X to -X and the strip beyond it tilts PEEL deg; the stalks
// stay vertical and the backing stretches, as the page draws it. A head passing the tray heads shrinks to
// r_pass (flex stand-in), so the strip BENDS: export with --keyframes 13 --deform strip.
// CHOSEN, not the page's: RS 2.0 (page 1.6) and RH 3.9 (page 4.0) so a head's flat underside reaches 1.9 mm
// past its stalk, inside Gate 7's 2 mm ledge; the rim stands UP from the plate (page: a skirt below it) so the
// tray prints flat with no bridge. MEASURED: nothing. CLR 0.20 per face UNVERIFIED; peel and pull force unknown.
// Assembly: lay the strip over the tray, rows offset, and press (bite 1.44 mm). ASSUMED, untested: each strip head
// sits between four rigid tray heads, so its stalk cannot lean; to pass, the solid TPU head must squeeze from 2*RH 7.8
// to 2*(d-RH) 4.93, 37 %, and it may not press on or peel at all. Print a bite test first: -D RH=3.45 (bite 0.54, 16 %).
// Print: tray PETG +z, plate on the bed, heads up. Strip TPU (95A) -z, backing top on the bed, heads up.
// Every head's bearing face prints as a 1.9 mm ledge round its stalk: watch it droop; slow the outer wall.
PITCH = 9;           // mm stalk pitch on each part's square grid
RS = 2.0;            // mm stalk radius (page 1.6; chosen, see header)
RH = 3.9;            // mm head radius (page 4.0; chosen, see header)
HS = 6;              // mm stalk length, plate or backing face to the head's flat face
TH = 2;              // mm head thickness, flat face to tip
TB = 3;              // mm strip backing thickness
WEB_T = 1.2;         // mm tray plate thickness
RIM_H = 4.6;         // mm tray height at the rim, plate included
WT = 2.6;            // mm rim wall thickness
NX = 4;              // tray stalks along x; the strip has NX-1
NY = 3;              // tray stalks along y; the strip has NY-1
MARGIN = 1;          // mm plate and backing past the half-pitch border
PEEL = 30;           // deg peel angle of the lifted strip
CLR = 0.20;          // mm clearance per face, UNVERIFIED
FN = 40;             // facets per head and stalk
PART = "all";        // tray | strip | all | none
POSE = 0;            // 0 pressed home, 1 peeled to the -X edge (every row free)

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module mushroom_dual_lock(pitch=PITCH, rs=RS, rh=RH, hs=HS, th=TH, tb=TB, web_t=WEB_T, rim_h=RIM_H, wt=WT,
        nx=NX, ny=NY, margin=MARGIN, peel=PEEL, clr=CLR, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    d = pitch / sqrt(2);                         // head-to-head centre distance, strip to tray
    tan_a = tan(peel);
    bite = 2 * rh - d;                           // radial overlap of a strip head with a tray head
    fit = d - rh - rs - c;                       // a head past the neighbouring stalk, less CLR
    zt0 = 2 * hs - c;                            // strip backing underside, pressed home
    L = nx * pitch / 2 + margin;
    W = ny * pitch / 2 + margin;
    xh = -L; x_end = L;
    xf = x_end - POSE * 2 * L;                   // peel front
    x0 = max(xf, xh);
    need = 2 * th + c;                           // lift that takes a strip head clear over a tray head
    nu = nx - 1; nr = ny - 1;
    col_x = [for (k = [0:nu - 1]) (k - (nu - 1) / 2) * pitch];
    lift = [for (x = col_x) max(0, x - xf) * tan_a];
    released = [for (l = lift) l >= need];
    passing = [for (l = lift) l > c && l < need];
    click_at = clamp((x_end - (col_x[nu - 1] - need / tan_a)) / (2 * L));
    last_clear = (col_x[0] - xh) * tan_a - need;
    r_pass = max(rs + 0.15, d - rh - c);
    n_rel = len([for (r = released) if (r) 1]);
    bury = min(tb - 0.3, rs * tan_a + 0.2);      // stalk root inside the (tilted) backing
    rt = rs + 0.5;                               // head tip radius
    rim_top = rim_h - web_t;
    assert(POSE >= 0 && POSE <= 1);
    assert(fit >= 0, "heads foul the neighbouring stalks: raise PITCH or cut RH");
    assert(bite > 0.5, "no bite: heads barely overlap");
    assert(rh - rs <= 2, "head underside ledge over Gate 7's 2 mm");
    assert(zt0 - hs - th > rim_top, "strip head tips reach the rim height");
    assert(rs + (nx - 1) / 2 * pitch < L - wt && rs + (ny - 1) / 2 * pitch < W - wt, "stalks in the rim");

    // A tray head: plate-buried stalk, flat underside at hs, taper to the tip.
    module tray_stalk() rotate([0, 0, 180 / fn]) rotate_extrude($fn = fn)
        polygon([[0, -web_t / 2], [rs, -web_t / 2], [rs, hs], [rh, hs], [rh, hs + 0.45 * th],
                 [rt, hs + th], [0, hs + th]]);
    // A strip head hanging from `base` (the backing underside over its axis); r is rh or r_pass.
    module strip_stalk(base, r) {
        zt = base - hs; zb = zt - th; t = min(rt, r - 0.05);
        rotate([0, 0, 180 / fn]) rotate_extrude($fn = fn)
            polygon([[0, zb], [t, zb], [r, zb + 0.55 * th], [r, zt], [rs, zt], [rs, base + bury], [0, base + bury]]);
    }
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();

    module tray() union() {
        difference() {
            translate([-L, -W, -web_t]) cube([2 * L, 2 * W, rim_h]);
            translate([-L + wt, -W + wt, 0]) cube([2 * (L - wt), 2 * (W - wt), rim_h]);
        }
        for (i = [0:nx - 1], j = [0:ny - 1])
            translate([(i - (nx - 1) / 2) * pitch, (j - (ny - 1) / 2) * pitch, 0]) tray_stalk();
    }
    module strip() union() {
        xz(2 * W) union() {                      // backing section: flat behind the front, tilted past it
            if (x0 - xh > 0.05) translate([xh, zt0]) square([x0 - xh, tb]);
            if (x_end - x0 > 0.05) translate([x0, zt0]) rotate(peel) square([(x_end - x0) / cos(peel), tb]);
        }
        for (k = [0:nu - 1], r = [0:nr - 1])
            translate([col_x[k], (r - (nr - 1) / 2) * pitch, 0])
                strip_stalk(zt0 + lift[k], passing[k] ? r_pass : rh);
    }
    if (PART == "tray" || PART == "all") tray();
    if (PART == "strip" || PART == "all") strip();

    // Analytic volumes at rest. A FN-gon of radius r has area k*pi*r^2.
    k = fn / (2 * PI) * sin(360 / fn);
    v_head = k * PI * (rh * rh * 0.45 * th + 0.55 * th / 3 * (rh * rh + rh * rt + rt * rt));
    v_tray = 2 * L * 2 * W * rim_h - 4 * (L - wt) * (W - wt) * rim_top + nx * ny * (k * PI * rs * rs * hs + v_head);
    v_strip = 2 * L * 2 * W * tb + nu * nr * (k * PI * rs * rs * hs + v_head);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tray\",\"strip\"],\"bear\":[[\"tray\",\"strip\"]],",
        "\"moves\":[\"strip\"],\"stays\":[\"tray\"],",
        "\"print\":{\"tray\":\"+z\",\"strip\":\"-z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"tray\":", v_tray, ",\"strip\":", v_strip, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " head_gap_at_rest=", (hs) - (zt0 - hs), " bite=", bite,
        " head_past_stalk=", fit, " head_ledge=", rh - rs, " r_pass=", r_pass, " pass_dia=", 2 * (d - rh), " pass_squeeze_pct=", 100 * (1 - (d - rh) / rh), " need_lift=", need,
        " peel_front=", xf, " rows_popped=", n_rel, "/", nu, " click_at=", click_at, " overlap_at=", click_at,
        " last_row_clear_at_full_peel=", last_clear, " plate=", 2 * L, "x", 2 * W, " tray_h=", hs + th,
        " assembled_h=", zt0 + tb, " fit_verified=0 force_modelled=0"));
}
mushroom_dual_lock(EMIT=true);
