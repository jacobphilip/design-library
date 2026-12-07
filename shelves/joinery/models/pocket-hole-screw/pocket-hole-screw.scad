// A2-20 pocket-hole screw: fastener + butt. SOLID-SPEC. mm. 2026-10-19. No library: cube() and cylinder().
// Load: the screws take the +X tension that would open the butt; each head bears on its pocket's step (the
// annulus square to the screw axis) and the thread bites the stile's blind pilot. The butt face x=0 against
// the stile's face x=-CLR takes the compression. No moment beyond what the shanks hold.
// From web/model.js: stock 20, rail 20x40x70, stile 20x20x70, screws at y=+-rail_w/4, 15 deg, head at
// (pkX+2, pkD/2), tip EMBED into the stile. Proportions follow STOCK. Screws: ISO 7049 ST4.2 pan-head tapping
// screws, head 8.0 x 3.1 (the page's Ø4, head 6.8 x 3 is nearest it); seat to tip 33.1 as drawn, stock length 32.
// Departure from the page (CHOSEN): the page's 15 deg rectangular slot is drawn as the true drilled pocket, a
// stepped bore on the screw axis: a head counterbore that breaks out of the rail's back as the oval pocket,
// and a clearance bore out through the butt face. PILOT_D 3.2 (0.76 d, for tapping PETG) is CHOSEN.
// MEASURED: nothing. CLR 0.20 UNVERIFIED. Screws unthreaded: shank pilot - DRAW_CLR, head DRAW_CLR off its step.
// CNC "hand": a router squares the two blanks only; the 15 deg stepped pockets need a pocket-hole jig and
// drill, and the stile pilots a drill guided from the pocket. No routed inside corner, so DOGBONE cuts nothing.
// Print (PETG): the rail on its butt end (+x), so both bores stand 15 deg off vertical and the step is a floor;
// the stile on its back (+x), pilots opening up. Watch: the pocket's lip at the rail back tapers to a knife
// edge as on a real pocket hole; elephant foot on the rail's butt face (trim it). POSE 1 withdraws the screws.
STOCK = 20;          // mm rail height and stile section; page coupon (-D STOCK=19.05 is a 3/4 in face frame)
RAIL_W = 2*STOCK;    // mm rail width, y (page 40)
RAIL_L = 3.5*STOCK;  // mm rail length from the butt, x (page 70)
STILE_L = 3.5*STOCK; // mm stile length, y (page 70)
ANG = 15;            // deg screw drive from the rail axis
PK_X = 0.8*STOCK;    // mm pocket setback from the butt (page pkX 16); head seat at PK_X + 2
PK_D = 0.6*STOCK;    // mm pocket depth from the rail back (page pkD 12); head seat at half this
EMBED = 0.7*STOCK;   // mm screw tip past the rail's butt plane, into the stile (page 14)
SCREW_D = 4.2;       // mm screw major diameter (ISO 7049 ST4.2; page 4)
HEAD_D = 8.0;        // mm screw head diameter (ISO 7049 ST4.2 dk max; page 6.8)
HEAD_H = 3.1;        // mm screw head height (ISO 7049 ST4.2 k max; page 3)
PILOT_D = 3.2;       // mm stile pilot for the self-tapping thread, CHOSEN, UNVERIFIED
CLR = 0.20;          // mm clearance per face: butt gap, rail bores, pilot depth past the tip, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought screw drawn under nominal where it seats (head step, pilot)
BIT_D = 6.35;        // mm router bit; squares the blanks only
DOGBONE = true;      // no routed pocket, mortise, slot or notch, so this changes no cut
PART = "all";        // rail | stile | screw_a | screw_b | all | none
POSE = 0;            // 0 = screws driven, joint tight; 1 = both screws withdrawn clear below the rail
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module pocket_hole_screw(stock=STOCK, rail_w=RAIL_W, rail_l=RAIL_L, stile_l=STILE_L, ang=ANG, pk_x=PK_X,
        pk_d=PK_D, embed=EMBED, screw_d=SCREW_D, head_d=HEAD_D, head_h=HEAD_H, pilot_d=PILOT_D, clr=CLR,
        draw_clr=DRAW_CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    s = stock;  c = cos(ang);  sn = sin(ang);  t = tan(ang);
    u = [-c, 0, sn];                             // screw axis, head toward the tip
    xh = pk_x + 2;  zh = pk_d/2;                 // head seat on the axis (page xH, zH)
    zat = function(x) zh + (xh - x)*t;           // axis height at x
    screw_l = (xh + embed)/c;                    // seat to tip (page screwL)
    tip = [xh, 0, zh] + screw_l*u;
    rb = screw_d/2 + clr;  rc = head_d/2 + clr;  rp = pilot_d/2;
    cb_l = (zh + rc)/sn + 2;                     // counterbore length back from the seat, out past the rail's back
    cb_end = [xh, 0, zh] - cb_l*u;
    x_st = -clr;                                 // stile face; the rail's butt is x=0
    ys = rail_w/4;
    travel = (tip[2] + rp)/sn + 1;               // tip drops below the rail's back
    pull = travel*POSE;
    floor_seat = zh - rc*c;                      // rail under the counterbore at the seat
    roof_exit = s - zat(0) - rb/c;               // rail above the clearance bore at the butt
    back = xh - (screw_l + clr)*c - rp*sn - (x_st - s);   // stile behind the pilot's end, along x
    roof_tip = s - (tip[2] + rp*c);              // stile above the pilot end
    land = ys - rc;                              // rail outside each pocket
    web = 2*ys - 2*rc;                           // rail between the pockets
    step = rc - rb;                              // head seat annulus width
    assert(POSE >= 0 && POSE <= 1);
    assert(pilot_d < screw_d, "pilot must be under the screw's major diameter to tap");
    assert(head_d/2 - draw_clr > rb + 0.4, "head would pass through the clearance bore");
    assert(floor_seat >= 1.2, "rail under the head seat is under three 0.4 mm lines");
    assert(roof_exit >= 1.2 && roof_tip >= 1.2, "a bore breaks out of the top face");
    assert(back >= 3, "stile back wall under 3 mm");
    assert(land >= 1.2 && web >= 1.2, "pockets break out of the rail's sides or into each other");
    assert(cb_end[0] + rc < rail_l, "counterbore runs out of the rail's far end");
    assert(-tip[0] > clr, "screw tip does not reach the stile");
    assert((dogbone == true || dogbone == false) && bit_d > 0);

    // a cylinder of radius r on the screw axis from a to b (distances from the seat along u)
    module on_axis(y, r, a, b) translate([xh, y, zh]) rotate([0, ang - 90, 0])
        translate([0, 0, a]) cylinder(r=r, h=b - a);

    module rail() difference() {
        translate([0, -rail_w/2, 0]) cube([rail_l, rail_w, s]);
        for (y = [-ys, ys]) {
            on_axis(y, rb, -0.01, xh/c + 3);            // clearance bore, out through the butt
            on_axis(y, rc, -cb_l, 0);                   // head counterbore, its floor the seat
        }
    }
    module stile() difference() {
        translate([x_st - s, -stile_l/2, 0]) cube([s, stile_l, s]);
        for (y = [-ys, ys]) on_axis(y, rp, 0, screw_l + clr);   // blind pilot
    }
    module screw(y) translate(-pull*u) {
        on_axis(y, head_d/2 - draw_clr, -draw_clr - head_h, -draw_clr);
        on_axis(y, rp - draw_clr, -draw_clr - 0.5, screw_l);
    }
    if (PART == "rail" || PART == "all") rail();
    if (PART == "stile" || PART == "all") stile();
    if (PART == "screw_a" || PART == "all") screw(-ys);
    if (PART == "screw_b" || PART == "all") screw(ys);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rail\",\"stile\",\"screw_a\",\"screw_b\"],",
        "\"bear\":[[\"rail\",\"stile\"],[\"screw_a\",\"rail\"],[\"screw_b\",\"rail\"],",
        "[\"screw_a\",\"stile\"],[\"screw_b\",\"stile\"]],",
        "\"moves\":[\"screw_a\",\"screw_b\"],\"stays\":[\"rail\",\"stile\"],",
        "\"print\":{\"rail\":\"+x\",\"stile\":\"+x\"},\"bought\":[\"screw_a\",\"screw_b\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " rail=", s, "x", rail_w, "x", rail_l, " stile=", s, "x", s, "x",
        stile_l, " ang=", ang, " screw_d=", screw_d, " screw_l=", screw_l, " head=", head_d, "x", head_h,
        " bore=", 2*rb, " counterbore=", 2*rc, " pilot=", pilot_d, " thread_bite=", (screw_d - pilot_d)/2,
        " seat=[", xh, ",", zh, "] tip_x=", tip[0], " tip_z=", tip[2], " embed_in_stile=", -tip[0] - clr,
        " butt_gap=", clr, " butt_mm2=", s*rail_w, " step=", step, " floor_at_seat=", floor_seat,
        " roof_at_butt=", roof_exit, " stile_back=", back, " stile_roof=", roof_tip, " land=", land,
        " web=", web, " travel=", travel, " pull=", pull, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
pocket_hole_screw(EMIT=true, FACETS=$fn);
