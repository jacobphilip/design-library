// L4-06 pinch clip (badge reel / clothes peg): two printed jaw halves on a bought pin, a bought spring between tails. mm.
// Load: friction. The spring pushes the tails apart, so each half turns about the pin and its jaw pad's inner face
// (z = +-CARD/2) bears on the gripped tab; a pull on the tab is resisted only by that friction. No click, by design.
// Geometry and defaults are web/model.js (2026-10). Each half: a hub cheek (one corner chamfered so the other half's
// jaw sweeps past), a jaw pad and a tail that cantilever across both cheeks, and a spring seat boss under the tail.
// The tail tips are bevelled at THETA_MAX, so at POSE 1 the bevels meet face to face 2*CLR apart: the squeeze stop.
// CHOSEN, not on the page: a conical spigot under each boss locates the spring (flat seats let it walk out), and
// the spring's inner radius SPRING_RI; the pin length is the ISO 2338 stock 16 (the page draws 2*W+3 = 17).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (pin bore, cheek gap, spigot). Spring rate, free length and
// the holding force are unknown. Pin retention (press, glue or peen in one bore) is not modelled.
// Bought, drawn as envelopes: pin ISO 2338 4 m6 x 16 dowel, DRAW_CLR under nominal; compression spring OD 2*SPRING_R,
// drawn at its installed length DRAW_CLR short of each seat (its ends follow the tilted seats as it bows); the tab
// is the gripped contents, drawn DRAW_CLR thin on each jaw face.
// Print (PETG): each half on its flat outer cheek face, the pin bore vertical: upper with its +y face down (-y),
// lower with its -y face down (+y). Every face is a wall but the seat boss and spigot, ledges under 2 mm.
// POSE 0 shut on the tab (working); 1 tails squeezed THETA_MAX each, jaws open. Watch elephant foot in the bore.
W = 7;              // mm cheek pair width along the pin (y); pads and tails are 1.5*W wide
T = 3.2;            // mm jaw pad and tail thickness
HUB_R = 5;          // mm hub cheek half-size (square, one corner chamfered)
PIN_R = 2;          // mm pivot pin radius (4 mm dowel)
PIN_L = 16;         // mm pivot pin length (ISO 2338 stock; page 17)
GRIP = 14;          // mm jaw pad length
TAIL_L = 16;        // mm tail length behind the hub
Z_TAIL = 6;         // mm tail underside above the pin axis (rest tail gap 2*Z_TAIL)
CARD = 2.4;         // mm gripped tab thickness
TAB_INSET = 1;      // mm tab inset from each end of the pad
SPRING_R = 2.8;     // mm spring outer radius (envelope)
SPRING_RI = 2.1;    // mm spring inner radius, CHOSEN (0.7 mm wire assumed)
SPRING_INSET = 4.5; // mm spring axis behind the hub
SEAT_R = 3.2;       // mm tail seat boss radius
SEAT_H = 0.6;       // mm tail seat boss height
SPIGOT_H = 1.0;     // mm locating spigot length below the boss, CHOSEN
SPIGOT_TIP = 1.2;   // mm locating spigot tip radius, CHOSEN
THETA_MAX = 18;     // deg each half turns at POSE 1
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on each seated face
FACETS = 64;        // facets per circle
PART = "all";       // upper | lower | pin | spring | tab | all | none
POSE = 0;           // 0 shut on the tab; 1 tails squeezed, jaws open
OVL = 0.5;          // mm overlap where a half's two extrusions join

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module pinch_clip(w=W, t=T, hub_r=HUB_R, pin_r=PIN_R, pin_l=PIN_L, grip=GRIP, tail_l=TAIL_L, z_tail=Z_TAIL,
        card=CARD, tab_inset=TAB_INSET, spring_r=SPRING_R, spring_ri=SPRING_RI, spring_inset=SPRING_INSET,
        seat_r=SEAT_R, seat_h=SEAT_H, spigot_h=SPIGOT_H, spigot_tip=SPIGOT_TIP, theta_max=THETA_MAX, clr=CLR,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    th = theta_max * POSE;
    hr = hub_r;
    hole = pin_r + c;
    slope = tan(theta_max);
    inset = c / cos(theta_max);
    x_end = -hr - tail_l;
    x_bev = -(z_tail - inset) / slope;                      // where the tail's underside bevel starts
    sx = -hr - spring_inset;                                // spring axis
    z_seat = z_tail - seat_h;                               // seat boss face, upper half's frame
    spig_r = spring_ri - c;
    tab_l = grip - 2 * tab_inset;
    // World z of a point of the upper half (its own frame x, z) at the current pose; the lower is its mirror.
    wz = function(x, z) x * sin(th) + z * cos(th);
    seat_mid = wz(sx, z_seat);
    spring_min = 2 * (wz(sx - spring_r, z_seat) - draw_clr);    // the spring's short side, at its -x edge
    spig_gap = 2 * wz(sx - spigot_tip, z_seat - spigot_h);      // spigot tip to spigot tip
    mouth = 2 * wz(hr + grip, card / 2);                        // inner faces at the pad tips
    tail_gap = 2 * wz(x_bev, z_tail);                           // tail undersides where the bevels start
    assert(POSE >= 0 && POSE <= 1);
    assert(x_bev > x_end && x_bev < sx - seat_r, "the tail bevel runs into the spring seat");
    assert(spig_r > spigot_tip && spring_ri < spring_r - 0.3, "spigot or spring section is impossible");
    assert(spig_gap > 2 * c, "the spigots meet before the tails do");
    assert(seat_r < w / 2 && seat_r > spring_r, "seat boss is wider than the tail or narrower than the spring");
    assert(pin_l > 2 * w, "pin shorter than the two cheeks");
    assert(hr / sqrt(2) - hole >= 0.8, "the chamfered cheek wall is under two lines");

    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module tail2d() polygon([[x_end, z_tail + t], [-hr, z_tail + t], [-hr, z_tail], [x_bev, z_tail],
        [x_end, -x_end * slope + inset]]);
    module pad2d() translate([hr, card / 2]) square([grip, t]);
    // Upper half in its own frame, at rest. The lower half is this turned 180 degrees about x.
    module half() union() {
        xz(c, w) difference() {
            union() {
                polygon([[-hr, -hr], [0, -hr], [hr, 0], [hr, hr], [-hr, hr]]);    // cheek
                translate([-hr, hr]) square([hr - hole, z_tail + t - hr]);         // cheek to tail
                tail2d();
                pad2d();
            }
            circle(r=hole);
        }
        xz(-w / 2, c + OVL) { tail2d(); pad2d(); }                                 // across the other cheek
        translate([sx, 0, z_seat]) cylinder(r=seat_r, h=seat_h + 0.1);
        translate([sx, 0, z_seat - spigot_h]) cylinder(r1=spigot_tip, r2=spig_r, h=spigot_h + 0.1);
    }
    module upper() rotate([0, -th, 0]) half();
    module lower() rotate([0, th, 0]) rotate([180, 0, 0]) half();
    module pin() translate([0, -pin_l / 2, 0]) rotate([-90, 0, 0]) cylinder(r=pin_r - draw_clr, h=pin_l);
    module tab() translate([hr + tab_inset, -w / 2, -card / 2 + draw_clr]) cube([tab_l, w, card - 2 * draw_clr]);
    // A thin disc under each seat, in that half's frame; the envelope is their hull, less the hull of the bores.
    module seat_disc(r, z0, h) translate([sx, 0, z0]) cylinder(r=r, h=h);
    module both_seats(r, z0, h) {
        rotate([0, -th, 0]) seat_disc(r, z0, h);
        rotate([0, th, 0]) mirror([0, 0, 1]) seat_disc(r, z0, h);
    }
    module spring() difference() {
        hull() both_seats(spring_r, z_seat - draw_clr - 0.01, 0.01);
        hull() both_seats(spring_ri, z_seat - draw_clr - 0.5, 1.5);
    }

    if (PART == "upper" || PART == "all") upper();
    if (PART == "lower" || PART == "all") lower();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "tab" || PART == "all") tab();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"upper\",\"lower\",\"pin\",\"spring\",\"tab\"],",
        "\"bear\":[[\"upper\",\"tab\"],[\"lower\",\"tab\"],[\"upper\",\"pin\"],[\"lower\",\"pin\"],",
        "[\"spring\",\"upper\"],[\"spring\",\"lower\"]],",
        "\"moves\":[\"upper\",\"lower\",\"spring\"],\"stays\":[\"pin\",\"tab\"],",
        "\"print\":{\"upper\":\"-y\",\"lower\":\"+y\"},\"bought\":[\"pin\",\"spring\",\"tab\"],",
        "\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " theta_deg=", th, " theta_max_deg=", theta_max,
        " contact_len=", POSE == 0 ? tab_l : 0, " mouth=", mouth, " mouth_max=", 2 * ((hr + grip) * sin(theta_max)
        + card / 2 * cos(theta_max)), " spring_len_rest=", 2 * (z_seat - draw_clr), " spring_len_mid=",
        2 * (seat_mid - draw_clr), " spring_len_short_side=", spring_min, " spigot_gap=", spig_gap,
        " tail_gap_at_bevel=", tail_gap, " bevel_gap_at_stop=", 2 * c, " pin_gap=", c + draw_clr,
        " cheek_gap=", 2 * c, " click_at=none overlap_at=0 fit_verified=0 force=unknown"));
}
pinch_clip(EMIT=true);
