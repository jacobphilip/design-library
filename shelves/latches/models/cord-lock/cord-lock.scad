// L4-15 cord-lock (stuff-sack barrel): a sprung plunger cup in a barrel cup, a cord through cross holes in both. mm.
// Load: the cord pulls along X. A bought spring pushes the plunger +Z, so the plunger hole's lower V flanks lift the
// cord into the barrel hole's upper V flanks: the cord is pinched between those four faces. Squeeze the button onto
// the barrel rim (POSE 1) and the holes line up: the cord runs free with HOLE_R - CORD_R all round.
// Geometry and defaults are web/model.js (2026-10). Departures, chosen here: both cross holes are BOSL2 45-degree
// teardrops, point up as each prints (barrel up, plunger down), so the pinch edges are V's, not arcs; the offset
// is therefore 2*sqrt(2)*(HOLE_R - CORD_R) = 3.39 mm, not the page's 2.4. LIP (barrel wall over the teardrop tip)
// is chosen, and the plunger length follows it so the button stops on the rim exactly when the holes align.
// The plunger floor has no vent (it would be a ledge printing upside down). The cord retains the plunger.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (plunger in bore); slop coupon (coupons/slop/) when read.
// Bought: a compression spring, OD 6.4, ID 4.4, free length > 6.6, solid <= 3.2 (rate unknown, UNVERIFIED), and a
// 3.6 mm drawcord. Both drawn as envelopes DRAW_CLR under nominal on each seated face.
// SCALE grows every proportion (-D SCALE=1.5 for a 5.4 mm cord); CLR and DRAW_CLR never scale.
// Print (PETG): barrel on its floor (+z), teardrop tips up. Plunger upside down on its button (-z): the floor is a
// 6.6 mm bridge closed on all sides, the teardrop tips point up. Watch elephant foot on the plunger's flange.
// Assembly: spring into the barrel, plunger on it, press, thread the cord through both holes, let go.
SCALE = 1;          // ratio, all proportions below (not CLR, DRAW_CLR)
RO = 7.5;           // mm barrel outside radius (15 mm across)
WALL = 2;           // mm barrel wall
FLOOR_T = 2.2;      // mm barrel floor
VENT_R = 1.4;       // mm barrel floor vent radius
P_WALL = 2;         // mm plunger wall
P_FLOOR = 1.6;      // mm plunger floor (spring seat)
BUTTON_T = 2;       // mm button cap thickness
BUTTON_OVER = 0.8;  // mm button rim past the plunger wall, lands on the barrel rim
BUTTON_VENT_R = 0.6; // mm button vent radius
HOLE_R = 3;         // mm cross-hole radius (teardrop round)
CORD_R = 1.8;       // mm cord radius (bought, 3.6 mm drawcord)
Z_HOLE = 17.6;      // mm barrel hole centre above the barrel's underside
LIP = 1.6;          // mm barrel wall above the teardrop tip (chosen)
SPRING_RO = 3.2;    // mm spring envelope outside radius (bought)
SPRING_RI = 2.2;    // mm spring envelope inside radius
SPRING_MIN = 3.2;   // mm spring length at full squeeze (>= solid length)
CORD_L = 27;        // mm cord stub length drawn
CLR = 0.20;         // mm per face, plunger in barrel bore. UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on each seated face
FACETS = 96;        // facets per circle
PART = "all";       // barrel | plunger | spring | cord | all | none
POSE = 0;           // 0 released: spring up, holes offset, cord pinched; 1 squeezed: holes aligned, cord free
EPS = 0.01;         // mm cut overshoot
include <BOSL2/std.scad>

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cord_lock(scale=SCALE, ro=RO, wall=WALL, floor_t=FLOOR_T, vent_r=VENT_R, p_wall=P_WALL, p_floor=P_FLOOR,
        button_t=BUTTON_T, button_over=BUTTON_OVER, button_vent_r=BUTTON_VENT_R, hole_r=HOLE_R, cord_r=CORD_R,
        z_hole=Z_HOLE, lip=LIP, spring_ro=SPRING_RO, spring_ri=SPRING_RI, spring_min=SPRING_MIN, cord_l=CORD_L,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    k = scale;  c = max(0.05, clr);
    Ro = ro*k;  ri = Ro - wall*k;  pro = ri - c;  pri = pro - p_wall*k;  fl = floor_t*k;  hr = hole_r*k;
    cr = cord_r*k;  zh = z_hole*k;  sro = spring_ro*k;  sri = spring_ri*k;  smin = spring_min*k;
    pfl = p_floor*k;  bt = button_t*k;  bro = pro + button_over*k;
    reach = sqrt(2)*(hr - cr);              // cord centre's rise from a hole centre into its V tip
    offset = 2*reach;                       // hole offset at rest: both V's on the cord
    travel = offset;                        // squeeze stroke, rim to button
    rim = zh + hr*sqrt(2) + lip*k;          // barrel rim height
    pz1 = fl + smin;                        // plunger underside, squeezed
    pz = pz1 + (1 - POSE)*travel;           // plunger underside now
    hole_p = zh - pz1;                      // plunger hole centre, plunger frame
    cap = rim - pz1;                        // button underside, plunger frame
    p_h = cap + bt;                         // plunger length
    z_cord = zh + (1 - POSE)*reach;         // cord centre now: midway between the two V limits
    spring_now = pz - fl;
    gap_free = hr - cr;
    assert(POSE >= 0 && POSE <= 1);
    assert(sro < ri - 0.5, "spring envelope rubs the bore");
    assert(hr < pri, "cross hole wider than the plunger bore");
    assert(hole_p - hr*sqrt(2) > pfl + 1, "plunger V tip runs into its floor");
    assert(cap - (hole_p + hr) >= 1.2*k, "under 1.2 mm of plunger wall above its hole");
    assert(bro < Ro, "button rim wider than the barrel");
    assert(cord_l > 2*Ro, "cord stub shorter than the barrel");

    // A teardrop through both walls along X, tip on +Z (or -Z when down).
    module cross(z, down=false) translate([0, 0, z]) mirror([0, 0, down ? 1 : 0])
        rotate([90, 0, 90]) linear_extrude(2*Ro + 2, center=true) teardrop2d(r=hr, ang=45);
    module barrel() difference() {
        cylinder(r=Ro, h=rim);
        translate([0, 0, fl]) cylinder(r=ri, h=rim);
        translate([0, 0, -EPS]) cylinder(r=vent_r*k, h=fl + 2*EPS);
        cross(zh);
    }
    module plunger() translate([0, 0, pz]) difference() {
        union() {
            cylinder(r=pro, h=cap + EPS);
            translate([0, 0, cap]) cylinder(r=bro, h=bt);
        }
        translate([0, 0, pfl]) cylinder(r=pri, h=cap - pfl);
        translate([0, 0, cap - EPS]) cylinder(r=button_vent_r*k, h=bt + 2*EPS);
        cross(hole_p, down=true);
    }
    module spring() translate([0, 0, fl + draw_clr]) difference() {
        cylinder(r=sro, h=spring_now - 2*draw_clr);
        translate([0, 0, -EPS]) cylinder(r=sri, h=spring_now);
    }
    module cord() translate([0, 0, z_cord]) rotate([0, 90, 0]) cylinder(r=cr - draw_clr, h=cord_l*k, center=true);

    if (PART == "barrel" || PART == "all") barrel();
    if (PART == "plunger" || PART == "all") plunger();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "cord" || PART == "all") cord();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"barrel\",\"plunger\",\"spring\",\"cord\"],",
        "\"bear\":[[\"barrel\",\"plunger\"],[\"barrel\",\"spring\"],[\"plunger\",\"spring\"],",
        "[\"barrel\",\"cord\"],[\"plunger\",\"cord\"]],",
        "\"moves\":[\"plunger\",\"spring\",\"cord\"],\"stays\":[\"barrel\"],",
        "\"print\":{\"barrel\":\"+z\",\"plunger\":\"-z\"},\"bought\":[\"spring\",\"cord\"],",
        "\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("clr=", c, " scale=", k, " od=", 2*Ro, " hole_offset_rest=", offset,
        " hole_offset_now=", (1 - POSE)*offset, " travel=", travel, " rim_to_button_now=", (1 - POSE)*travel,
        " cord_d=", 2*cr, " pinch_gap_rest=", draw_clr, " cord_gap_free=", gap_free,
        " barrel_rim=", rim, " plunger_len=", p_h, " spring_len_rest=", travel + smin,
        " spring_len_squeezed=", smin, " spring_len_now=", spring_now, " overlap_at=0 click_at=null",
        " fit_verified=0 force=unknown"));
}
cord_lock(EMIT=true);
