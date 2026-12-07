// L4-03 toolbox draw catch (Stanley FatMax plastic-box lever catch), a working coupon. mm. 2026-10-20.
// Three mouldings: box body with two pivot lugs, lever (paddle, pivot boss and hook, one part), lid with keeper bar.
// Load: lid lift +Z; the keeper bar's top bears on the hook's underside, down the paddle into the pin and the lugs.
// The spring only returns the paddle (tail pushed out below the pivot, hook in above it); it is not the land.
// Geometry and defaults are web/model.js derive()/pieces(), 2026-10. No library: cube/cylinder/polygon only.
// Departures (CHOSEN, not on the page): a bought pin through a pivot boss (r = LUG_R) replaces the trunnions;
// the catch is centred on the box's full width (the page's section offset dropped); lugs stand from the floor;
// the spring sits in a teardrop seat SEAT_D deep in the front wall, backed by a pad inside the box.
// Bought: ISO 8734 dowel pin Ø4 × 12 (pressed in the lugs, running in the boss); compression spring Ø4 OD,
// free length ≥ 12 assumed, rate unknown; both drawn DRAW_CLR under nominal where they seat face on face.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bar to hook, lid to walls, boss bore, lugs to paddle).
// The lid has no hinge here: the coupon tests the catch, the lid is placed by hand.
// Print (PETG): body floor down (+z), lug bores and spring seat are teardrops, point up. Lever on its side
// (+y) so the hook's root lies in the layer plane and the bore stands vertical. Lid bottom down (+z).
// Watch elephant foot on the lever's bed face (pivot running fit) and the 1.2 mm over the lug bores.
// POSE 0 latched (CLICK on close, at 0); 1 the paddle pulled out THETA_MAX, hook clear of the bar.
BOX_L = 40;          // mm box length (x)
BOX_W = 26;          // mm box width (y)
BOX_H = 22;          // mm box height to the wall tops
WALL = 2.4;          // mm box wall
FLOOR = 2.4;         // mm box floor
LID_T = 2.4;         // mm lid plate
KD = 4;              // mm keeper bar depth past the box front (x)
KH = 4.4;            // mm keeper bar height from the lid's underside
STAND = 4;           // mm paddle stand-off from the bar's outer face
PT = 3.2;            // mm paddle thickness (x)
LEVER_W = 7.2;       // mm paddle width (y)
TAIL = 9;            // mm paddle tail below the pivot
AZ = 12;             // mm pivot height above the box underside
HOOK_T = 2.4;        // mm hook thickness
OV = 2.4;            // mm seated hook-over past the bar's outer face
RAMP_L = 3;          // mm lead-in ramp length on the hook's nose (x)
RAMP_H = 1.4;        // mm lead-in ramp drop
PIN_D = 4;           // mm pivot pin nominal diameter (ISO 8734 Ø4)
PIN_L = 12;          // mm pivot pin length
LUG_R = 4;           // mm lug and pivot boss radius
LUG_T = 2.4;         // mm lug thickness (y)
SPRING_D = 4;        // mm spring outside diameter (bought)
SEAT_D = 3;          // mm spring seat depth into the front wall (CHOSEN)
BACK = 1.2;          // mm material behind the seat and over its point (CHOSEN)
THETA_MAX = 25;      // deg paddle swing at POSE 1
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats face on face
FACETS = 48;         // facets per circle
PART = "all";        // body | lever | lid | pin | spring | all | none
POSE = 0;            // 0 latched; 1 paddle pulled THETA_MAX, hook clear

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module toolbox_draw_catch(box_l=BOX_L, box_w=BOX_W, box_h=BOX_H, wall=WALL, floor_t=FLOOR, lid_t=LID_T,
        kd=KD, kh=KH, stand=STAND, pt=PT, lever_w=LEVER_W, tail=TAIL, az=AZ, hook_t=HOOK_T, ov=OV,
        ramp_l=RAMP_L, ramp_h=RAMP_H, pin_d=PIN_D, pin_l=PIN_L, lug_r=LUG_R, lug_t=LUG_T, spring_d=SPRING_D,
        seat_d=SEAT_D, back=BACK, theta_max=THETA_MAX, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE,
        EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    th = theta_max * POSE;
    lid_z = box_h + c;  bar_x = box_l + kd;  bar_top = lid_z + kh;        // lid underside, bar outer face, bar top
    ax = bar_x + stand + pt / 2;                                          // pivot x
    inner = ax - pt / 2;  z_h = bar_top + c;  top = z_h + hook_t;          // paddle inner face, hook underside, top
    tip_x = inner - stand - ov;                                           // hook nose, over the bar by ov
    dx = tip_x - ax;  dz = z_h - az;  rr = sqrt(dx * dx + dz * dz);
    clear_deg = atan2(-dx, dz) + asin(max(-1, min(1, (bar_x - ax) / rr)));
    overlap_at = clear_deg / theta_max;
    tip_now = ax + dx * cos(th) + dz * sin(th);
    hook_over_now = max(0, bar_x - tip_now);
    pin_r = pin_d / 2;  sr = spring_d / 2;  seat_r = sr + c;
    y_lug = lever_w / 2 + c;                                              // lug inner face
    z_s = az - tail + sr + 0.5;                                           // spring axis, as the page
    x_seat = box_l - seat_d;                                              // seat floor
    pad_t = (box_l - wall) - (x_seat - back);                             // pad behind the seat, inside the box
    pad_w = seat_r + back;  pad_h = z_s + seat_r * sqrt(2) + back;
    // The tail's inner face is the rotated plane through (inner, az); the spring's lowest fibre meets it first.
    fx = ax - pt / 2 * cos(th);  fz = az + pt / 2 * sin(th);
    x_tail = fx + (z_s - sr - fz) * tan(th);
    spring_len = x_tail - draw_clr - (x_seat + draw_clr);
    spring_rest = inner - x_seat - 2 * draw_clr;
    assert(POSE >= 0 && POSE <= 1);
    assert(clear_deg < theta_max, "the hook never clears the bar");
    assert(ov >= 0.5, "hook-over under 0.5 mm: a drop pops it open");
    assert(pin_l <= 2 * (y_lug + lug_t), "pin longer than the lugs");
    assert(pin_l >= 2 * (y_lug + 0.4 * lug_t), "pin too short to seat in the lugs");
    assert(pad_t >= 0.8, "no pad behind the spring seat");
    assert(z_s + sr < az - lug_r, "spring reaches the pivot boss");
    assert(az + lug_r < box_h, "lugs above the box");

    module xz(w, y0) translate([0, y0 + w, 0]) rotate([90, 0, 0]) linear_extrude(w) children();   // y0..y0+w
    module tear(r) union() { circle(r); polygon([[0, 0], [r / sqrt(2), r / sqrt(2)], [0, r * sqrt(2)], [-r / sqrt(2), r / sqrt(2)]]); }
    module pivot() translate([ax, 0, az]) rotate([0, th, 0]) translate([-ax, 0, -az]) children();

    module body() difference() {
        union() {
            difference() {
                translate([0, -box_w / 2, 0]) cube([box_l, box_w, box_h]);
                translate([wall, -box_w / 2 + wall, floor_t]) cube([box_l - 2 * wall, box_w - 2 * wall, box_h]);
            }
            for (y0 = [y_lug, -y_lug - lug_t]) xz(lug_t, y0)                // lugs, standing from the floor
                polygon(concat([[box_l - wall, 0], [ax + lug_r, 0]],
                    [for (a = [0:7.5:90]) [ax + lug_r * cos(a), az + lug_r * sin(a)]], [[box_l - wall, az + lug_r]]));
            translate([x_seat - back, -pad_w, 0]) cube([pad_t + 0.5, 2 * pad_w, pad_h]);   // seat pad, into the wall
        }
        translate([x_seat, 0, z_s]) rotate([90, 0, 90]) linear_extrude(seat_d + 1) tear(seat_r);   // spring seat
        xz(2 * (y_lug + lug_t) + 2, -y_lug - lug_t - 1) translate([ax, az]) tear(pin_r);         // pin bores, press
    }
    module lever() pivot() xz(lever_w, -lever_w / 2) difference() {
        union() {
            translate([inner, az - tail]) square([pt, top - (az - tail)]);
            polygon([[tip_x, z_h], [inner + pt / 2, z_h], [inner + pt / 2, top], [tip_x + ramp_l, top], [tip_x, top - ramp_h]]);
            translate([ax, az]) circle(lug_r);                                                    // pivot boss
        }
        translate([ax, az]) circle(pin_r + c);                                                    // running bore
    }
    module lid() xz(box_w, -box_w / 2) polygon([[0, lid_z], [bar_x, lid_z], [bar_x, bar_top],
        [box_l, bar_top], [box_l, lid_z + lid_t], [0, lid_z + lid_t]]);
    module pin() translate([ax, pin_l / 2, az]) rotate([90, 0, 0]) cylinder(r=pin_r - draw_clr, h=pin_l);
    module spring() translate([x_seat + draw_clr, 0, z_s]) rotate([0, 90, 0]) cylinder(r=sr, h=spring_len);

    if (PART == "body" || PART == "all") body();
    if (PART == "lever" || PART == "all") lever();
    if (PART == "lid" || PART == "all") lid();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "spring" || PART == "all") spring();

    v_lid = box_w * (box_l * lid_t + kd * kh);
    v_pin = 0.5 * FACETS * pow(pin_r - draw_clr, 2) * sin(360 / FACETS) * pin_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lever\",\"lid\",\"pin\",\"spring\"],",
        "\"bear\":[[\"lever\",\"lid\"],[\"body\",\"lid\"],[\"lever\",\"pin\"],[\"body\",\"pin\"],",
        "[\"body\",\"spring\"],[\"lever\",\"spring\"]],",
        "\"moves\":[\"lever\",\"spring\"],\"stays\":[\"body\",\"lid\",\"pin\"],",
        "\"print\":{\"body\":\"+z\",\"lever\":\"+y\",\"lid\":\"+z\"},\"bought\":[\"pin\",\"spring\"],",
        "\"clr\":", c, ",\"analytic\":{\"lid\":", v_lid, ",\"pin\":", v_pin, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " hook_over_seated=", ov, " hook_over_now=", hook_over_now,
        " theta_deg=", th, " clear_deg=", clear_deg, " overlap_at=", overlap_at, " click_at=0",
        " pivot=[", ax, ",", az, "] bar_top=", bar_top, " hook_underside=", z_h,
        " pin_bore=", pin_d, " boss_bore=", pin_d + 2 * c, " lug_gap=", c,
        " spring_rest=", spring_rest, " spring_now=", spring_len, " seat_depth=", seat_d,
        " fit_verified=0 force=unknown spring_rate=unknown"));
}
toolbox_draw_catch(EMIT=true);
