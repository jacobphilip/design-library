// C6-09 spring poppet check, Swagelok C-series reference; trial coupon. mm. 2026-10-20.
// Load: reverse (WET outlet, above) pressure and the spring push the poppet -Z: poppet face -> squeezed ring ->
// groove floor, and the poppet lands on the inner land (z=HEIGHT). Spring reaction +Z: bridge lugs -> the slot
// ceilings in the three posts. Forward (DRY inlet, the bore) pressure lifts the poppet; flow leaves between posts.
// Geometry is web/model.js's: 6 bore, 1.8 walls, 4.2 x 2.4 face gland, 3 section, 2 poppet, 6 lift, bridge at 28,
// stem r1.5, spring r3.4 x 1.2 wire x 24 free. No library: cylinder/polygon/rotate_extrude only.
// CHOSEN here (the page draws a half-section cage that can't hold a bridge): three 40 deg posts POST_T thick, guiding
// the poppet rim at CLR; a 60 deg twist bayonet (lugs into post slots with a twist stop); a solid base to the bed
// in place of the page's 2.4 inlet stub (its flange would hang 6 mm); spring-centring spigot; pin hole depth.
// Bought: helical compression spring to EN 15800, 1.2 wire x 6.8 mean dia x 24 free (rate unknown); O-ring 10.8 ID x
// 3 section, commercial metric (ISO 3601-1 has no 3 section; page choice, 0 % stretch); stem ISO 2338 3 x 30 dowel.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (poppet rim, pin hole in bridge, lug slots); 20 % squeeze and
// 70.1 % fill are the page's TRIAL choices. Bayonet is held by spring preload and friction only (no detent).
// Print (PETG, 0.4): body upright (+z), inlet face down; slot ceilings are 1.4 ledges. Poppet sealing face down
// (+z): check the face is flat. Bridge flat (+z). Watch elephant foot on the poppet face and the gland corners.
// POSE 0 = closed and sealed; 0..0.4 the ring relaxes as the poppet rises; 0.4..1 lifts LIFT (spring shortens).
BORE = 3;           // mm inlet bore RADIUS (6 bore)
WALL = 1.8;         // mm inner land width (4 roads of 0.45)
HEIGHT = 6;         // mm body height to the land and gland wall tops
WIDTH = 4.2;        // mm groove width
DEPTH = 2.4;        // mm groove depth = closed ring height
SECTION = 3;        // mm free O-ring cross-section
LID = 2;            // mm poppet disc and bridge thickness
LIFT = 6;           // mm poppet lift at POSE 1
BRIDGE = 28;        // mm bridge underside above the inlet face
STEM = 1.5;         // mm stem pin RADIUS (ISO 2338 3 mm)
PIN_L = 30;         // mm stem pin length (ISO 2338 3 x 30)
SKIN = 1.2;         // mm poppet face under the pin hole
SPRING_R = 3.4;     // mm spring mean radius
WIRE = 1.2;         // mm spring wire
FREE_L = 24;        // mm spring free length
SPIGOT = 4;         // mm spring-centring spigot height on the poppet (chosen)
POST_T = 3.2;       // mm post radial thickness (chosen; the page's posts are 1.8 square)
POST_DEG = 40;      // deg post angular width, three posts (chosen)
SLOT = 1.4;         // mm bayonet slot depth into the post (chosen; a ledge under 2)
CAP = 2;            // mm post above the slot (chosen)
LUG_DEG = 28;       // deg bridge lug angular width (chosen)
STOP_DEG = 6;       // deg slot's closed end, the twist stop (chosen)
HUB = 7;            // mm bridge hub radius (chosen)
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought part is drawn under nominal where it seats
PART = "all";       // body | poppet | bridge | spring | ring | pin | all | none
POSE = 0;           // 0 closed -> 0.4 ring free -> 1 lifted LIFT
$fn = 96;

module spring_poppet_check(bore=BORE, wall=WALL, height=HEIGHT, width=WIDTH, depth=DEPTH, section=SECTION,
        lid=LID, lift=LIFT, bridge=BRIDGE, stem=STEM, pin_l=PIN_L, skin=SKIN, spring_r=SPRING_R, wire=WIRE,
        free_l=FREE_L, spigot=SPIGOT, post_t=POST_T, post_deg=POST_DEG, slot=SLOT, cap=CAP, lug_deg=LUG_DEG,
        stop_deg=STOP_DEG, hub=HUB, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=96) {
    $fn = FACETS;
    c = max(0.05, clr);  dc = draw_clr;
    s = 1 - POSE;                                         // the page's Close
    t = max(0, min(1, (s - 0.6)/0.4));                    // squeeze window
    h = section + (depth - section)*t;                    // ring height
    b = section*section/h;                                // ring width, area conserved
    gi = bore + wall;  go = gi + width;  outer = go + post_t;  floor = height - depth;
    rc = (gi + go)/2;  zc = floor + h/2;
    up_ = lift*(1 - max(0, min(1, s/0.6)));
    top = floor + h + up_;                                // poppet underside
    rp = go - c;                                          // poppet rim, CLR inside the posts
    rl = go + slot - c;                                   // bridge lug tip, CLR inside the slot back
    zt = bridge + lid + cap;                              // body top
    spring_l = bridge - top - lid;
    hole_d = lid + spigot - skin;                         // pin hole depth
    gap_deg = 120 - post_deg;
    lug_mid = post_deg/2 - stop_deg - c/go*180/PI - lug_deg/2;   // lug centre from the post centre, deg
    assert(POSE >= 0 && POSE <= 1);
    assert(section*section/depth <= width, "closed ring wider than the groove");
    assert(depth < section, "no squeeze");
    assert(rc + section/2 <= rp, "poppet does not cover the free ring");
    assert(hub <= go - c, "hub fouls the posts");
    assert(lug_deg + 2*c/go*180/PI < gap_deg, "lug does not pass between the posts");
    assert(lug_deg + 2*c/go*180/PI <= post_deg - stop_deg, "lug longer than its slot");
    assert(spring_r - wire/2 - c > stem, "spigot thinner than the pin");
    assert(spring_l < free_l, "spring not preloaded");
    assert(height + skin + pin_l > bridge + lid, "closed, the pin stops short of the bridge top");

    // A sector of angle a0..a1 deg, radius r, as a 2D polygon.
    module sector(r, a0, a1) polygon(concat([[0, 0]],
        [for (i = [0:16]) let(a = a0 + (a1 - a0)*i/16) r*[cos(a), sin(a)]]));
    module body() difference() {
        cylinder(r=outer, h=zt);
        translate([0, 0, -1]) cylinder(r=bore, h=zt + 2);
        translate([0, 0, floor]) difference() {                         // groove, open into the chamber
            cylinder(r=go, h=zt);  translate([0, 0, -1]) cylinder(r=gi, h=zt + 2); }
        translate([0, 0, height]) cylinder(r=go, h=zt);                  // chamber
        for (k = [0:2]) {
            a = 120*k;
            translate([0, 0, height]) linear_extrude(zt)                 // window between posts
                sector(2*outer, a + post_deg/2, a + 120 - post_deg/2);
            translate([0, 0, bridge - c]) linear_extrude(lid + c)       // bayonet slot, open at -angle end
                sector(go + slot, a - post_deg/2 - 2, a + post_deg/2 - stop_deg);
        }
    }
    module poppet() translate([0, 0, top]) difference() {
        union() { cylinder(r=rp, h=lid);  cylinder(r=spring_r - wire/2 - c, h=lid + spigot); }
        translate([0, 0, skin]) cylinder(r=stem, h=lid + spigot);
    }
    // Lugs sit against the twist stop, CLR short of it at r = go.
    module bridgep() translate([0, 0, bridge]) linear_extrude(lid) difference() {
        union() {
            circle(r=hub);
            for (k = [0:2]) let(a1 = 120*k + post_deg/2 - stop_deg - c/go*180/PI)
                intersection() { circle(r=rl); sector(2*rl, a1 - lug_deg, a1); }
        }
        circle(r=stem + c);
    }
    module spring() translate([0, 0, top + lid + dc]) difference() {
        cylinder(r=spring_r + wire/2 - dc, h=spring_l - 2*dc);
        translate([0, 0, -1]) cylinder(r=spring_r - wire/2 + dc, h=spring_l + 2);
    }
    module ring() translate([0, 0, zc]) rotate_extrude()
        translate([rc, 0]) scale([b/2 - dc, h/2 - dc]) circle(r=1, $fn=48);
    module pin() translate([0, 0, top + skin + dc]) cylinder(r=stem - dc, h=pin_l);
    if (PART == "body" || PART == "all") body();
    if (PART == "poppet" || PART == "all") poppet();
    if (PART == "bridge" || PART == "all") bridgep();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "ring" || PART == "all") ring();
    if (PART == "pin" || PART == "all") pin();

    squeeze = 100*(1 - depth/section);
    fill = 100*PI*section*section/(4*width*depth);
    spring_closed = bridge - height - lid;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"poppet\",\"bridge\",\"spring\",\"ring\",\"pin\"],",
        "\"bear\":[[\"poppet\",\"body\"],[\"ring\",\"body\"],[\"ring\",\"poppet\"],[\"spring\",\"poppet\"],",
        "[\"spring\",\"bridge\"],[\"bridge\",\"body\"],[\"pin\",\"poppet\"]],",
        "\"moves\":[\"poppet\",\"pin\",\"spring\"],\"stays\":[\"body\",\"bridge\"],",
        "\"print\":{\"body\":\"+z\",\"poppet\":\"+z\",\"bridge\":\"+z\"},",
        "\"bought\":[\"spring\",\"ring\",\"pin\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("squeeze_pct=", squeeze, " fill_pct=", fill, " ring_h=", h, " ring_w=", b,
        " ring_rc=", rc, " ring_id_free=", 2*(rc - section/2), " groove=", gi, "..", go, " poppet_r=", rp,
        " poppet_underside=", top, " lift=", top - height, " spring_l=", spring_l,
        " spring_preload_mm=", free_l - spring_closed, " spring_compression_mm=", free_l - spring_l,
        " pin_above_bridge=", top + skin + pin_l - bridge - lid, " lug_r=", rl, " lug_bearing=", rl - go,
        " body_r=", outer, " body_h=", zt, " twist_deg=", 60 - lug_mid,
        " stretch_pct=0 squeeze_verified=0 fit_verified=0 cracking_pressure=unknown pressure_tested=0"));
}
spring_poppet_check(EMIT=true, FACETS=$fn);
