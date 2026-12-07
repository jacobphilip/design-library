// L1-20 zip-pull eject button (luggage TSA lock release; combination gate omitted). mm. 2026-10-21.
// Load: each zip pull is lifted +Z; its eye's lower bridge bears up on a square bolt's underside, the bolt
// cantilevers FREE mm from the guide wall's +X face and bears up on its bore roof. One carriage pulls both
// bolts -X by their feet (groove front wall on the foot's +X face); a bought spring pushes it back +X.
// Geometry and defaults are web/model.js (P, derive, pieces). Chosen here, not on the page: each bolt has a
// FOOT_D x FOOT_L foot at its root and the carriage sits under the bolts with a groove open to -Y and the top
// (the page leaves the bolt-to-carriage joint undrawn); CAR_W 8 not 4, so the button clears the bolt ends;
// LEFT -28 not -25, so a bolt fits the bay to be fed through its bore; a floor stop rib for the rest position;
// spring seats (teardrop holes) at SPRING_Z; pulls drawn lifted (loaded), as the page draws them.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bores, groove, floor, stop). No force is modelled.
// Bought: one compression spring, OD 3.0, wire 0.4, free > 16, solid <= 9 (rate UNVERIFIED); drawn as its solid OD envelope.
// Assembly: feed both bolts tip-first through the bores from the bay; slide the carriage in from the open -Y
// side on the floor, its groove catching both feet; squeeze the spring to < 10 mm and let it seat in both
// holes; press the button, drop the pulls' eyes in from the top, release. Housing is sectioned: no -Y wall, no roof.
// Print (PETG): housing floor down (+z); carriage on its base (+z); bolts on their side (+y), lengthwise, so
// bending is in the layer plane; pulls flat (+x). Watch the foot root and elephant foot on the carriage.
FREE = 12;           // mm bolt length beyond the guide wall's +X face
SECTION = 2.5;       // mm square bolt section
TRAVEL = 6;          // mm button stroke
PENETRATION = 4;     // mm bolt tip past the eye's near (-X) face at rest
ROOT = -6;           // mm carriage front face at rest
CAR_W = 8;           // mm carriage depth in X (page 4; chosen)
CAR_Y = 12;          // mm carriage half-width in Y
BOLT_Z = 9;          // mm bolt axis height
PITCH = 8;           // mm bolt axis offset from Y=0
EYE_WALL = 3;        // mm zip-pull eye wall
EYE_T = 3;           // mm zip-pull eye thickness in X
EYE_TOP = 28;        // mm zip-pull eye top
FLOOR = 3;           // mm housing floor
WALL = 3;            // mm housing walls
HALF_D = 17;         // mm housing half-depth in Y
GUIDE_H = 15;        // mm housing wall height
LEFT = -28;          // mm housing -X end (page -25; chosen)
BUTTON_H = 9;        // mm button height above the bolt top
BUTTON_Y = 3;        // mm button half-width in Y
FOOT_D = 2;          // mm bolt foot depth below the bolt (chosen)
FOOT_L = 1.6;        // mm bolt foot length in X (chosen)
GROOVE_FRONT = 1.6;  // mm carriage wall in front of the groove (chosen)
STOP_H = 3;          // mm rest stop rib height above the floor (chosen)
SPRING_R = 1.5;      // mm spring outside radius (bought, OD 3.0)
SPRING_WIRE = 0.4;   // mm spring wire (bought; the envelope is drawn solid)
SPRING_Z = 5.8;      // mm spring axis height (chosen)
WALL_SEAT = 2;       // mm spring hole depth in the housing's -X wall (chosen)
CAR_SEAT = 3;        // mm spring hole depth in the carriage (chosen)
CLR = 0.20;          // mm per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on each seated face
FACETS = 48;         // facets per circle
PART = "all";        // housing | carriage | bolt_a | bolt_b | pull_a | pull_b | spring | all | none
POSE = 0;            // 0 bolts through both eyes (rest, the CLICK), 1 button pressed TRAVEL, both tips clear

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module zip_pull_eject_button(free=FREE, section=SECTION, travel=TRAVEL, penetration=PENETRATION, root=ROOT,
        car_w=CAR_W, car_y=CAR_Y, bolt_z=BOLT_Z, pitch=PITCH, eye_wall=EYE_WALL, eye_t=EYE_T, eye_top=EYE_TOP,
        floor_t=FLOOR, wall=WALL, half_d=HALF_D, guide_h=GUIDE_H, left=LEFT, button_h=BUTTON_H,
        button_y=BUTTON_Y, foot_d=FOOT_D, foot_l=FOOT_L, groove_front=GROOVE_FRONT, stop_h=STOP_H,
        spring_r=SPRING_R, spring_wire=SPRING_WIRE, spring_z=SPRING_Z, wall_seat=WALL_SEAT, car_seat=CAR_SEAT,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    e = 0.01;                                   // cutter overshoot
    press = POSE*travel;
    s = section;  half = s/2 + c;
    zb = bolt_z - s/2;  zt = bolt_z + s/2;      // bolt underside and top
    eye_x = free - penetration;
    eye_bot = bolt_z - half - eye_wall;
    right = free + 2*wall;
    gx1 = root - groove_front;                  // groove front (+X) wall, carriage frame at rest
    gx0 = gx1 - foot_l - 2*c;                   // groove rear wall
    xb = gx0 + c;                               // bolt back end = foot's -X face
    cx0 = root - car_w;                         // carriage back face
    car_z0 = floor_t + c;
    car_top = zb - c;
    groove_z = zb - foot_d - c;
    groove_y1 = pitch + s/2 + c;                // groove closed past bolt_a's foot
    button_top = zt + button_h;
    bolt_len = free - xb;
    bay = -wall - (left + wall);
    wall_hole = left + wall - wall_seat;        // spring seat bottom in the -X wall
    spring_len = cx0 + car_seat - press - wall_hole;
    spring_rest = cx0 + car_seat - wall_hole;
    spring_pressed = spring_rest - travel;
    mouth_gap = cx0 - (left + wall);
    hole_r = spring_r + c;
    overlap = penetration - press;
    slender = free/s;
    assert(POSE >= 0 && POSE <= 1);
    assert(travel > penetration, "pressed tips do not clear the eyes");
    assert(bay >= bolt_len + 0.5, "bay too short to feed a bolt through its bore");
    assert(spring_pressed < mouth_gap, "spring cannot be squeezed in between its seats");
    assert(groove_z - car_z0 >= 1.2, "carriage under its groove is thin");
    assert(spring_z - hole_r - car_z0 >= 0.8, "spring hole breaks the carriage underside");
    assert(spring_z + hole_r*sqrt(2) < button_top && hole_r < button_y,"spring hole tip leaves the button");
    assert(cx0 + car_seat < gx0, "spring hole runs into the groove");
    assert(pitch - s/2 - (button_y) >= 1, "button too close to a bolt");
    assert(floor_t + stop_h < zb - c, "stop rib reaches the bolts");
    assert(car_y + c < half_d - wall, "carriage wider than the housing");
    assert(eye_x + eye_t < right - wall, "eye meets the +X wall");

    // A teardrop along X in a YZ section, tip +Z, so a horizontal hole prints without a ceiling.
    module tear(r) hull() { circle(r); polygon([[0, r*sqrt(2)], [-0.01, 0], [0.01, 0]]); }
    module along_x(x0, len) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(len) children();
    module xz(width) translate([0, width/2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();

    module housing() difference() {
        union() {
            translate([left, -half_d, 0]) cube([right - left, 2*half_d, floor_t]);
            translate([left, -half_d, 0]) cube([wall, 2*half_d, guide_h]);                     // -X wall
            translate([right - wall, -half_d, 0]) cube([wall, 2*half_d, guide_h]);             // +X wall
            translate([left, half_d - wall, 0]) cube([right - left, wall, guide_h]);           // +Y wall
            translate([-wall, -half_d, 0]) cube([wall, 2*half_d, guide_h]);                    // guide wall
            translate([root + c, -car_y, 0]) cube([-wall/2 - root - c, 2*car_y, floor_t + stop_h]);  // rest stop
        }
        for (y = [-pitch, pitch]) translate([-wall - e, y - half, bolt_z - half]) cube([wall + 2*e, 2*half, 2*half]);
        translate([0, 0, spring_z]) along_x(wall_hole, wall_seat + e) tear(hole_r);
    }
    module carriage() translate([-press, 0, 0]) difference() {
        union() {
            translate([cx0, -car_y, car_z0]) cube([car_w, 2*car_y, car_top - car_z0]);
            translate([cx0, -button_y, car_z0]) cube([gx0 - cx0, 2*button_y, button_top - car_z0]);
        }
        translate([gx0, -car_y - e, groove_z]) cube([gx1 - gx0, groove_y1 + car_y + e, car_top - groove_z + e]);
        translate([0, 0, spring_z]) along_x(cx0 - e, car_seat + e) tear(hole_r);
    }
    module bolt(y) translate([-press, y, 0]) xz(s)
        polygon([[xb, zb - foot_d], [xb + foot_l, zb - foot_d], [xb + foot_l, zb], [free, zb], [free, zt], [xb, zt]]);
    module pull(y) translate([eye_x, y, 0]) rotate([90, 0, 90]) linear_extrude(eye_t) difference() {
        translate([-half - eye_wall, eye_bot]) square([2*(half + eye_wall), eye_top - eye_bot]);
        translate([-half, bolt_z - half]) square([2*half, eye_top - eye_wall - (bolt_z - half)]);
    }
    module spring() translate([0, 0, spring_z]) along_x(wall_hole + draw_clr, spring_len - 2*draw_clr) circle(spring_r - draw_clr);

    if (PART == "housing" || PART == "all") housing();
    if (PART == "carriage" || PART == "all") carriage();
    if (PART == "bolt_a" || PART == "all") bolt(pitch);
    if (PART == "bolt_b" || PART == "all") bolt(-pitch);
    if (PART == "pull_a" || PART == "all") pull(pitch);
    if (PART == "pull_b" || PART == "all") pull(-pitch);
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"carriage\",\"bolt_a\",\"bolt_b\",\"pull_a\",\"pull_b\",",
        "\"spring\"],\"bear\":[[\"housing\",\"carriage\"],[\"housing\",\"bolt_a\"],[\"housing\",\"bolt_b\"],",
        "[\"carriage\",\"bolt_a\"],[\"carriage\",\"bolt_b\"],[\"bolt_a\",\"pull_a\"],[\"bolt_b\",\"pull_b\"],",
        "[\"housing\",\"spring\"],[\"carriage\",\"spring\"]],",
        "\"moves\":[\"carriage\",\"bolt_a\",\"bolt_b\",\"spring\"],\"stays\":[\"housing\",\"pull_a\",\"pull_b\"],",
        "\"print\":{\"housing\":\"+z\",\"carriage\":\"+z\",\"bolt_a\":\"+y\",\"bolt_b\":\"+y\",\"pull_a\":\"+x\",",
        "\"pull_b\":\"+x\"},\"bought\":[\"spring\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("clr=", c, " press=", press, " overlap=", overlap,
        " withdrawal_clear_at_full=", travel - penetration, " slender_L_over_t=", slender,
        " slender_flag=", slender > 8 ? 1 : 0, " click_at=0 overlap_at=", penetration/travel,
        " bolt_len=", bolt_len, " bay=", bay, " foot=", foot_l, "x", foot_d, "x", s,
        " spring_len_now=", spring_len, " spring_rest=", spring_rest, " spring_pressed=", spring_pressed,
        " seat_mouth_gap=", mouth_gap, " bore=", 2*half, " eye_opening=", 2*half, "x", eye_top - eye_wall - (bolt_z - half),
        " housing=", right - left, "x", 2*half_d, "x", guide_h, " fit_verified=0 force=unknown"));
}
zip_pull_eject_button(EMIT=true);
