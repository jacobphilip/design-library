// A8-01 粽角榫 zòngjiǎo sǔn: a leg and two rails meeting in a three-way mitred corner. mm. 2026-10-20.
// Frame (web/model.js): outer corner at the origin, top face z=0, leg down -z, rail_x along +x, rail_y along +y.
// The corner cube splits on the three 45° planes x=y, -z=x, -z=y; the leg keeps a land of SKIN under the top.
// Load: rails bear -z on the leg's two 45° mitred shoulders (land and tenon tops stand CLR*sqrt2 further off,
// so the mitres close first); lateral ±x/±y loads bear on the cheeks of the leg's two hidden upright tenons.
// rail_x's hidden tab lies on the leg's y-side mitre under rail_y's shoulder, so rail_x goes on first, off last.
// From the page: section 20, arms 3 sections, land 0.15 section, tenon positions, CLR, lifts L+s and L.
// CHOSEN here (not on the page, and the page itself calls its tenon layout an interpretation, not a
// documented variant): the tab's plan and its 45° top, TAB_T, and the socket roof one SKIN under the top.
// POSE lifts rail_y (0..0.5), then rail_x. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. No library.
// CNC "hand": the 45° three-way mitred shoulders are sawn and pared (a router can't cut them). The sockets
// are plunged from each rail's underside, but at coupon size they're narrower than BIT_D, so they're chopped
// square with a chisel; a socket gets dogbones only where the bit fits. The leg's tenons are sawn and pared.
// Print (PETG): leg standing on its foot (+z); its mitres face up and its tenons stand up. Both rails show face
// down (-z); the only overhang is rail_x's tab top, at 45°. The tenons' layers cross their roots, so they're a
// fit test, not a strength test.
STOCK = 20;          // mm square section of all three members (page 20; full size is the furniture's own leg section)
ARM = 3*STOCK;       // mm length of each arm from the outer corner (page L = 3 sections)
SKIN = 0.15*STOCK;   // mm land: the rails' top skin over the leg's flat top and over the sockets (page 0.15)
TX = [0.65, 0.85, 0.26, 0.39]*STOCK; // mm leg tenon under rail_x: x0, x1, y0, y1 (page)
TY = [0.26, 0.39, 0.75, 0.89]*STOCK; // mm leg tenon under rail_y: x0, x1, y0, y1 (page)
TAB = [0.40, 0.60, 0.35, 0.65]*STOCK; // mm rail_x tab plan: x0, x1, y0, y1 (chosen; it crosses the x=y mitre)
TAB_T = 0.20*STOCK;  // mm tab depth, vertical, above the leg's y-side mitre (chosen)
CLR = 0.20;          // mm per face: mitres, cheeks, socket roofs, tab, UNVERIFIED; never scales
LIFT_Y = ARM + STOCK; // mm rail_y lift at POSE 0.5 and after (page explode L+s)
LIFT_X = ARM;        // mm rail_x lift at POSE 1 (page explode L)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone a socket's corners where the bit fits the socket; false: square, chisel-cut
PART = "all";        // leg | rail_x | rail_y | all | none
POSE = 0;            // 0 = assembled; 0..0.5 lifts rail_y, 0.5..1 then lifts rail_x; the leg stays
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module zongjiao_sun(stock=STOCK, arm=ARM, skin=SKIN, tx=TX, ty=TY, tab=TAB, tab_t=TAB_T, clr=CLR,
        lift_y=LIFT_Y, lift_x=LIFT_X, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  k = skin;
    o1 = clr*sqrt(2);                  // vertical offset that puts a 45° face CLR away
    g = clr/sqrt(2);                   // each rail stands back this far in x - y from the x=y mitre
    B = arm + s + 10;                  // big enough to pass every part
    up_y = lift_y*min(1, 2*POSE);
    up_x = lift_x*max(0, 2*POSE - 1);
    sock = function(t) [t[0] - clr, t[1] + clr, t[2] - clr, t[3] + clr];
    sx = sock(tx);  sy = sock(ty);
    wx = min(sx[1] - sx[0], sx[3] - sx[2]);  wy = min(sy[1] - sy[0], sy[3] - sy[2]);
    r = bit_d/2;  q = (r - 0.05)/sqrt(2);   // dogbone centre: on the bisector, its edge 0.05 past the corner
    dog_x = dogbone && wx >= bit_d;  dog_y = dogbone && wy >= bit_d;
    tab_min = tab_t - o1;              // tab depth over the leg, vertical
    shoulder = tab[0] - clr + g - tab_t - o1;  // rail_y left over the tab at its thinnest, vertical
    eng_x = tx[0] - (k + clr);  eng_y = ty[2] - (k + clr);   // tenon height above the mitre, short side
    assert(POSE >= 0 && POSE <= 1);
    assert(k > clr && k < tx[0] && k < ty[2], "the land must sit above both tenons' mitre");
    assert(min(tx[1] - tx[0], tx[3] - tx[2], ty[1] - ty[0], ty[3] - ty[2]) >= 1.2, "a tenon is under three 0.4 mm lines");
    assert(max(sx[1], sx[3], sy[1], sy[3]) < s && min(sx[0], sx[2], sy[0], sy[2]) > 0, "a socket leaves the corner");
    assert(sx[3] + g < sx[0] && sy[1] + g < sy[2], "a socket crosses the x=y mitre");
    assert(min(sx[2], sy[0], sx[0] - sx[3] - g, sy[2] - sy[1] - g) >= 1.2, "a socket wall is under three 0.4 mm lines");
    assert(k - clr - o1 >= 1.2, "socket roof or land skin under three 0.4 mm lines");
    assert(tab[0] < tab[3] && tab[2] < tab[0] && tab[2] >= tab_t, "the tab must cross the x=y mitre below the top");
    assert(tab[1] + clr < sx[0] && (tab[0] - clr > sy[1] || tab[3] + clr < sy[2]), "the tab meets a socket");
    assert(tab_min >= 1.2 && shoulder >= 1.2, "tab or rail_y shoulder under three 0.4 mm lines");
    assert(lift_x > s - k && lift_y >= lift_x, "a lift does not clear the tenons, or rail_y would meet rail_x");

    // A member's 45° mitre as a profile in (u, z), u = x or y; region below z = -max(u - off, land).
    module mitre_prof(u0, u1, off, land, zb) polygon([[u0, zb], [u1, zb], [u1, -(u1 - off)],
        [land + off, -land], [u0, -land]]);
    module along_y(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module along_x(x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) children();
    // The leg grown by CLR on its mitres and by CLR + o1 on its land: what each rail must stay out of. A rail
    // dropping -z closes a 45° mitre's CLR after o1 of travel, so the flat land must stand o1 further off.
    module leg_grown() intersection() {
        along_y(-B, B) mitre_prof(-B, s + o1, o1, k - clr - o1, -B);
        along_x(-B, B) mitre_prof(-B, s + o1, o1, k - clr - o1, -B);
    }
    module socket(t, dog) {
        // Roof o1 above the tenon's CLR, for the same reason as the land.
        translate([t[0], t[2], -B]) cube([t[1] - t[0], t[3] - t[2], B - k + o1]);
        if (dog) for (cx = [0, 1], cy = [0, 1])
            translate([cx ? t[1] - q : t[0] + q, cy ? t[3] - q : t[2] + q, -B]) cylinder(r=r, h=B - k + o1);
    }
    module leg() union() {
        intersection() {
            along_y(0, s) mitre_prof(0, s, 0, k, -arm);
            along_x(0, s) mitre_prof(0, s, 0, k, -arm);
        }
        for (t = [tx, ty]) translate([t[0], t[2], -s]) cube([t[1] - t[0], t[3] - t[2], s - k - clr]);
    }
    module rail_x() translate([0, 0, up_x]) difference() {
        union() {
            translate([0, 0, -s]) linear_extrude(s) polygon([[g, 0], [arm, 0], [arm, s], [s + g, s]]);
            // The tab: under z = -(y - tab_t), parallel to the leg's y-side mitre; the leg cut takes its floor.
            along_x(tab[0], tab[1]) polygon([[tab[2], -s], [tab[3], -s], [tab[3], -(tab[3] - tab_t)],
                [tab[2], -(tab[2] - tab_t)]]);
        }
        leg_grown();
        socket(sx, dog_x);
    }
    module rail_y() translate([0, 0, up_y]) difference() {
        translate([0, 0, -s]) linear_extrude(s) polygon([[0, g], [s, s + g], [s, arm], [0, arm]]);
        leg_grown();
        // The tab grown by CLR, and everything below it: rail_y keeps only the shoulder over it.
        along_x(tab[0] - clr, tab[1] + clr) polygon([[tab[2] - clr, -B], [tab[3] + clr, -B],
            [tab[3] + clr, -(tab[3] + clr - tab_t - o1)], [tab[2] - clr, -(tab[2] - clr - tab_t - o1)]]);
        socket(sy, dog_y);
    }
    if (PART == "leg" || PART == "all") leg();
    if (PART == "rail_x" || PART == "all") rail_x();
    if (PART == "rail_y" || PART == "all") rail_y();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"leg\",\"rail_x\",\"rail_y\"],",
        "\"bear\":[[\"leg\",\"rail_x\"],[\"leg\",\"rail_y\"],[\"rail_x\",\"rail_y\"]],",
        "\"moves\":[\"rail_x\",\"rail_y\"],\"stays\":[\"leg\"],",
        "\"print\":{\"leg\":\"+z\",\"rail_x\":\"-z\",\"rail_y\":\"-z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " arm=", arm, " land=", k, " mitre_gap=", clr,
        " tenon_x=", tx[1] - tx[0], "x", tx[3] - tx[2], " tenon_y=", ty[1] - ty[0], "x", ty[3] - ty[2],
        " socket_x=", sx[1] - sx[0], "x", sx[3] - sx[2], " socket_y=", sy[1] - sy[0], "x", sy[3] - sy[2],
        " engagement_x=", eng_x, " engagement_y=", eng_y, " socket_roof_skin=", k - o1, " land_gap=", clr + o1, " tenon_top_gap=", clr + o1,
        " tab_depth=", tab_min, " shoulder_over_tab=", shoulder, " order=rail_x,rail_y",
        " lift_y=", up_y, " of ", lift_y, " lift_x=", up_x, " of ", lift_x,
        " dogbone_corners=", (dog_x ? 4 : 0) + (dog_y ? 4 : 0), " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
zongjiao_sun(EMIT=true);
