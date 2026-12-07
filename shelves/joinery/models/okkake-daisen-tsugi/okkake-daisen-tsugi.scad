// A3-04 追掛大栓継 okkake-daisen-tsugi, pinned oblique scarf: two identical halves, one reversed, and two komisen. mm. 2026-10-20.
// Load -z bears on the sloping lap (A's top, B's underside, CLR apart normal to the slope); axial pull or push
// meets the two square pins on their bore flats, then the lap ends on the steps. No library: cube/cylinder/polygon.
// From web/model.js: stock 20 square, half 60 long, overlap 40, step 5, pins 5 square at x=+-12 standing 6 proud.
// Every length is a multiple of STOCK; CLR does not scale. Frame: lap centred on x=0, A below, B = A turned 180 deg
// about y and lifted STOCK; B slides on from +y because the profile is constant across y. MEASURED: nothing.
// CLR 0.20 per face is UNVERIFIED. POSE 0-0.5 lifts both pins LIFT clear; 0.5-1 slides B out +y by SLIDE (CHOSEN).
// CNC "2". Setup 1: half lying on its side face (+y up), the stepped sloping profile cut through the width with
// BIT_D; its one inside corner (step to slope) dogboned along y. Setup 2: half on its bottom face, both pin
// mortises cut through with MBIT_D, four dogbones each. Both bits 1/8 in: a 1/4 in bit is wider than the 5.4 mortise,
// and its step dogbone would leave 1.15 mm of the 5.08 mm step face at coupon size; 3.175 leaves 3.11 (step_flat).
// DOGBONE=false is the square hand-cut joint. Pins are not changed to suit the dogbones.
// Print (PETG): half_a as modelled (+z), half_b top face down (-z), so each slope faces up and both bores are
// vertical; the step dogbone's upper arc is a small overhang. Pins lying on a side (+x). Watch elephant foot
// on the lap ends and on the bore flats (0.9 mm wide with the 1/8 in dogbones); ream a pin bore if it binds.
STOCK = 20;            // mm square section of both halves (-D STOCK=120 is a 120 mm sugi beam, CHOSEN)
HALF_L = 3.0*STOCK;    // mm each half's length (page 60)
LAP = 2.0*STOCK;       // mm overlap along x (page 40)
STEP = 0.25*STOCK;     // mm step at each end of the slope (page 5)
PIN = 0.25*STOCK;      // mm square pin side (page 5)
PIN_X = 0.6*STOCK;     // mm pin centres at x = +-PIN_X (page 12)
PROUD = 0.3*STOCK;     // mm pin standing above B's top (page 6)
CLR = 0.20;            // mm per face: normal to the slope, at both lap ends and on every bore flat, UNVERIFIED
LIFT = 1.3*STOCK;      // mm the pins rise in the first half of POSE (bottom clears B's top), CHOSEN
SLIDE = 2.0*STOCK;     // mm B slides +y in the second half of POSE (page explode)
BIT_D = 3.175;         // mm router bit for the profile (1/8 in flat end mill; see header)
MBIT_D = 3.175;        // mm router bit for the pin mortises (1/8 in flat end mill), CHOSEN
DOGBONE = true;        // true: dogboned inside corners for the router; false: square, hand-cut
PART = "all";          // half_a | half_b | pin_a | pin_b | all | none
POSE = 0;              // 0 = assembled, pins driven; 0.5 = pins lifted LIFT; 1 = B slid SLIDE out along +y
EPS = 0.01;            // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// One half in the joint frame: full section for x < -lap/2, the sloping lap from there to +lap/2, bottom at z=0.
module a3_04_half(stock=STOCK, half_l=HALF_L, lap=LAP, step=STEP, pin=PIN, pin_x=PIN_X, clr=CLR,
                  bit_d=BIT_D, mbit_d=MBIT_D, dogbone=DOGBONE) {
    w = stock;  h = stock;  s = (h - 2*step)/lap;  g = clr*sqrt(1 + s*s);  q = pin/2 + clr;
    f = function(x) h/2 - s*x;
    xe = -lap/2 - (half_l - lap) - clr/2;  xa = -lap/2 - clr/2;  xb = lap/2 - clr/2;
    za = f(xa) - g/2;  zb = f(xb) - g/2;
    r = bit_d/2;  phi = (90 - atan(s))/2;                       // bisector of the step-to-slope air sector
    rm = mbit_d/2;  om = (rm - 0.05)/sqrt(2);
    difference() {
        rotate([90, 0, 0]) linear_extrude(w, center=true)
            polygon([[xe, 0], [xb, 0], [xb, zb], [xa, za], [xa, h], [xe, h]]);
        if (dogbone) translate([xa + (r - 0.05)*cos(phi), 0, za + (r - 0.05)*sin(phi)])
            rotate([90, 0, 0]) cylinder(r=r, h=w + 2, center=true, $fn=48);
        for (x = [-pin_x, pin_x]) {
            translate([x - q, -q, -EPS]) cube([2*q, 2*q, h + 2*EPS]);
            if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
                translate([x + sx*(q - om), sy*(q - om), -EPS]) cylinder(r=rm, h=h + 2*EPS, $fn=32);
        }
    }
}
// One square pin, bottom flush with A's underside, standing PROUD above B.
module a3_04_pin(stock=STOCK, pin=PIN, proud=PROUD)
    translate([-pin/2, -pin/2, 0]) cube([pin, pin, stock + proud]);

module okkake_daisen_tsugi(stock=STOCK, half_l=HALF_L, lap=LAP, step=STEP, pin=PIN, pin_x=PIN_X, proud=PROUD,
        clr=CLR, lift=LIFT, slide=SLIDE, bit_d=BIT_D, mbit_d=MBIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;  s = (h - 2*step)/lap;  g = clr*sqrt(1 + s*s);  q = pin/2 + clr;
    up = lift*min(1, 2*POSE);  out = slide*max(0, 2*POSE - 1);
    r = bit_d/2;  rm = mbit_d/2;  alpha = (90 + atan(s))/2;  d = r - 0.05;  dm = rm - 0.05;
    bite = d*cos(alpha) + sqrt(r*r - pow(d*sin(alpha), 2));    // step dogbone's reach along each wall (alpha: half the air sector)
    step_face = h - (h/2 - s*(-lap/2 - clr/2) - g/2);           // A's step face height
    step_flat = dogbone ? step_face - bite : step_face;
    mbite = dm/sqrt(2) + sqrt(rm*rm - dm*dm/2);                 // mortise dogbone's reach along each wall
    flat = dogbone ? 2*q - 2*mbite : 2*q;                       // bore flat left on each wall
    edge = lap/2 - pin_x - q;  wall = w/2 - q - (dogbone ? rm - dm/sqrt(2) : 0);
    thin = step - g/2;
    assert(POSE >= 0 && POSE <= 1);
    assert(lap < half_l && 2*step < h, "the lap must leave a full section and a slope");
    assert(thin >= 1.2 && edge >= 1.2 && wall >= 1.2, "a lap end, end ligament or bore wall is under three 0.4 mm lines");
    assert(pin_x + q < lap/2, "the pins must pass through both halves inside the lap");
    assert(lift >= h, "the pins must clear B's top before it slides");
    assert(slide >= w, "B must slide fully off A");
    assert(!dogbone || mbit_d <= 2*q, "the mortise bit does not fit the pin mortise");
    assert(!dogbone || flat >= 0.5, "the mortise dogbones leave no flat for the pin to bear on");
    assert(!dogbone || step_flat > 0, "the step dogbone eats the whole step face");

    module half() a3_04_half(stock, half_l, lap, step, pin, pin_x, clr, bit_d, mbit_d, dogbone);
    if (PART == "half_a" || PART == "all") half();
    if (PART == "half_b" || PART == "all")
        translate([0, out, h]) mirror([0, 0, 1]) mirror([1, 0, 0]) half();   // 180 deg about y: the same part
    if (PART == "pin_a" || PART == "all") translate([-pin_x, 0, up]) a3_04_pin(stock, pin, proud);
    if (PART == "pin_b" || PART == "all") translate([pin_x, 0, up]) a3_04_pin(stock, pin, proud);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"half_a\",\"half_b\",\"pin_a\",\"pin_b\"],",
        "\"bear\":[[\"half_a\",\"half_b\"],[\"pin_a\",\"half_a\"],[\"pin_a\",\"half_b\"],",
        "[\"pin_b\",\"half_a\"],[\"pin_b\",\"half_b\"]],",
        "\"moves\":[\"half_b\",\"pin_a\",\"pin_b\"],\"stays\":[\"half_a\"],",
        "\"print\":{\"half_a\":\"+z\",\"half_b\":\"-z\",\"pin_a\":\"+x\",\"pin_b\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"pin_a\":", pin*pin*(h + proud), ",\"pin_b\":", pin*pin*(h + proud), "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " half_l=", half_l, " joint_l=", 2*half_l - lap, " lap=", lap,
        " step=", step, " slope=", s, " slope_deg=", atan(s), " lap_gap_normal=", clr, " lap_gap_vertical=", g,
        " end_gap=", clr, " pin=", pin, " bore=", 2*q, " pin_x=", pin_x, " pin_len=", h + proud,
        " bore_flat=", flat, " end_ligament=", edge, " bore_wall=", wall, " thin_lap_end=", thin,
        " step_face=", step_face, " step_flat=", step_flat, " bearing_mm2=", lap*w*sqrt(1 + s*s),
        " lift=", up, " slide=", out, " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
okkake_daisen_tsugi(EMIT=true);
