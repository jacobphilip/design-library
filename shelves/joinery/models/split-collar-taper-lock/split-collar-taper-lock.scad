// A1-18 / A5-23 split clamp collar on an Ø8 shaft — SOLID-SPEC. mm. 2026-10-20.
// One printed collar (a ring with one true slit and two integral ears), a printed Ø8 shaft stand-in, and a bought
// ISO 4762 M4x20 socket-head bolt with an ISO 4032 M4 nut crossing the ears along y. Shaft axis +z, slit on +x.
// Load: the bolt's tension pulls the ears together (head on the +y ear face, nut on the -y ear face), closing the
// slit so the bore grips the shaft; axial load and torque pass by friction across the bore. No key, no rating.
// No library: cube(), cylinder() and polygon() only. Geometry and defaults are web/model.js's (2026-09-17).
// CHOSEN here, not on the page: the nut (the page's far ear stands for a threaded lug; the grade buys a nut), the
// M4x20 stock length, the teardrop ear holes, and POSE's nut-then-bolt order.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bore, ear holes, head and nut gaps: the relaxed state).
// Tightening closes 2*pi*CLR of slit before the bore touches the shaft; the 2 mm slit leaves the rest for preload.
// Clamp force, slip torque and PETG creep under preload are not modelled; flex and threads are not drawn.
// POSE 0 is assembled and relaxed; 0-NUT_END backs the nut off the bolt's end along -y, then the bolt withdraws
// along +y. The collar then slides off the shaft along +z (not animated).
// Print (PETG): collar end down (+z), bore vertical; the ear holes are 45° teardrops pointing +z, so no support.
// Watch the ears peeling across layers when tightened: snug, don't crank. Shaft standing (+z), round in section;
// give it a brim. A real steel Ø8 rod drops straight in.
OUTER_R = 10;        // mm collar outside radius
HEIGHT = 12;         // mm collar height (z)
SHAFT_D = 8;         // mm shaft diameter
SHAFT_L = 60;        // mm printed shaft length, centred on the collar
SPLIT = 2;           // mm slit width, through the ring and between the ears
EAR_W = 10;          // mm ear length along x
EAR_T = 6;           // mm each ear's thickness along y
EAR_OVERLAP = 2;     // mm ears run this far inside the collar's outside radius
BOLT_D = 4;          // mm ISO 4762 M4 shank diameter
BOLT_L = 20;         // mm ISO 4762 stock length under the head (grip 14 + nut 3.2 + 2.8 past)
HEAD_D = 7;          // mm ISO 4762 M4 head diameter
HEAD_H = 4;          // mm ISO 4762 M4 head height
NUT_AF = 7;          // mm ISO 4032 M4 nut across flats
NUT_H = 3.2;         // mm ISO 4032 M4 nut thickness
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats face on face
NUT_END = 0.4;       // POSE where the nut is off and the bolt starts to withdraw
PART = "all";        // collar | shaft | bolt | nut | all | none
POSE = 0;            // 0 assembled, relaxed; NUT_END nut off; 1 bolt withdrawn clear of the ears
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module split_collar_taper_lock(outer_r=OUTER_R, height=HEIGHT, shaft_d=SHAFT_D, shaft_l=SHAFT_L, split=SPLIT,
        ear_w=EAR_W, ear_t=EAR_T, ear_overlap=EAR_OVERLAP, bolt_d=BOLT_D, bolt_l=BOLT_L, head_d=HEAD_D,
        head_h=HEAD_H, nut_af=NUT_AF, nut_h=NUT_H, clr=CLR, draw_clr=DRAW_CLR, nut_end=NUT_END,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    bore = shaft_d/2 + clr;            // bore radius
    hole = bolt_d/2 + clr;             // ear hole radius (the round part of the teardrop)
    gap = split/2;
    ear_x = outer_r - ear_overlap;     // ears' inner end
    ear_x1 = ear_x + ear_w;            // ears' outer end
    bolt_x = ear_x + ear_w/2;
    bolt_z = height/2;
    ear_end = gap + ear_t;             // ears' outside faces at y = +-ear_end
    head_y = ear_end + clr;            // head's underside
    nut_y = -ear_end - clr;            // nut's face on the -y ear
    tip_y = head_y - bolt_l;           // bolt's tip
    past = nut_y - nut_h - tip_y;      // bolt standing past the nut
    wall = outer_r - bore;
    lig = min(ear_w/2 - hole, bolt_z - hole, height - bolt_z - hole*sqrt(2));   // thinnest ear ligament
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    nut_off = (past + nut_h + 2)*win(0, nut_end);
    bolt_off = (bolt_l + 2*ear_end + 2)*win(nut_end, 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 2, "collar wall under 2 mm");
    assert(lig >= 1.2, "ear ligament under three 0.4 mm lines");
    assert(ear_x > bore && gap < bore, "ears inside the bore, or slit wider than it");
    assert(past >= 0, "bolt too short to pass the nut");
    assert(head_d <= ear_w && nut_af/cos(30) <= min(ear_w, height), "head or nut overhangs its ear face");

    // Ear hole in the xz plane, run along y: a circle with a 45° point toward +z, so it prints without support.
    module teardrop2d(r) hull() { circle(r=r); translate([0, r*sqrt(2)]) square(0.01, center=true); }
    module collar() difference() {
        union() {
            cylinder(r=outer_r, h=height);
            translate([ear_x, -ear_end, 0]) cube([ear_w, 2*ear_end, height]);
        }
        translate([0, 0, -1]) cylinder(r=bore, h=height + 2);
        translate([0, -gap, -1]) cube([ear_x1 + 1, split, height + 2]);
        translate([bolt_x, ear_end + 1, bolt_z]) rotate([90, 0, 0])
            linear_extrude(2*ear_end + 2) teardrop2d(hole);
    }
    module shaft() translate([0, 0, (height - shaft_l)/2]) cylinder(d=shaft_d, h=shaft_l);
    module bolt() translate([bolt_x, bolt_off, bolt_z]) rotate([-90, 0, 0]) {   // local +z is world +y
        translate([0, 0, head_y]) cylinder(d=head_d, h=head_h);
        translate([0, 0, tip_y]) cylinder(d=bolt_d, h=bolt_l + 0.01);
    }
    module nut() translate([bolt_x, nut_y - nut_off, bolt_z]) rotate([90, 0, 0]) difference() {
        rotate([0, 0, 30]) cylinder(d=(nut_af - 2*draw_clr)/cos(30), h=nut_h, $fn=6);   // flats on x
        translate([0, 0, -1]) cylinder(d=bolt_d + 2*draw_clr, h=nut_h + 2);
    }
    if (PART == "collar" || PART == "all") collar();
    if (PART == "shaft" || PART == "all") shaft();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "nut" || PART == "all") nut();

    // Analytic volumes (the gate checks them to 2 %): plan area by hand, times height, less the two ear holes.
    half = function(r, g) g*sqrt(r*r - g*g) + r*r*asin(g/r)*PI/180;    // disk r, x > 0 and |y| < g
    seg = outer_r^2*acos(ear_x/outer_r)*PI/180 - ear_x*sqrt(outer_r^2 - ear_x^2); // disk past x = ear_x
    plan = PI*outer_r^2 + ear_w*2*ear_end - seg - PI*bore^2 - (split*ear_x1 - half(bore, gap));
    v_collar = plan*height - (0.75*PI*hole^2 + hole^2)*2*ear_t;
    v_shaft = PI*(shaft_d/2)^2*shaft_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"collar\",\"shaft\",\"bolt\",\"nut\"],",
        "\"bear\":[[\"collar\",\"shaft\"],[\"bolt\",\"collar\"],[\"nut\",\"collar\"],[\"bolt\",\"nut\"]],",
        "\"moves\":[\"nut\",\"bolt\"],\"stays\":[\"collar\",\"shaft\"],",
        "\"print\":{\"collar\":\"+z\",\"shaft\":\"+z\"},\"bought\":[\"bolt\",\"nut\"],\"clr\":", clr, ",",
        "\"analytic\":{\"collar\":", v_collar, ",\"shaft\":", v_shaft, "}}"));
    if (EMIT) echo("DERIVED", str("shaft_d=", shaft_d, " bore_d=", 2*bore, " clr_per_face=", clr,
        " ear_hole_d=", 2*hole, " collar_wall=", wall, " ear_ligament=", lig, " slit=", split,
        " slit_to_contact=", 2*PI*clr, " slit_left_for_preload=", split - 2*PI*clr,
        " grip_area=", PI*shaft_d*height, " bolt=ISO4762 M", bolt_d, "x", bolt_l, " grip=", 2*ear_end + 2*clr,
        " bolt_past_nut=", past, " nut_backoff=", past + nut_h + 2, " bolt_withdraw=", bolt_l + 2*ear_end + 2,
        " fit_verified=0"));
}
split_collar_taper_lock(EMIT=true, FACETS=$fn);
