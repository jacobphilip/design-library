// A6-40 hip rafter and two jacks: an outside plate corner, the backed hip seated over it, a jack head each side. mm.
// Frame: the page's turned -45 deg so the hip runs +x (its centre line y=0); the plates' outer corner at the origin,
// side plate along -45 deg, end plate along +45 deg, z up. Load -z: each jack's plumb cheek onto the hip's side; the
// hip's level seat (z=PLATE_H+CLR) onto both plates' tops; the corner pin locates the end plate's lap on the side's.
// From web/model.js: 6x6 plates 31 long, 4x10 hip run 36, 3x6 jacks at 22, notch 1, pin 3/4 square standing 1.5
// proud, 9:12, all in inches times SCALE. Typical sizes, not stated (HABS draws the roof, not its framing).
// Chosen, not from the page: the hip heel sits CLR from the plates' inner faces measured square to them (page: CLR
// along the hip, CLR/sqrt2 square); the 45 deg frame turn, so the hip and both jack cheeks print on a flat face.
// The jack heads are stubs, as on the page: feet, nails and the hip's ridge end are off the coupon; hold or tape them.
// MEASURED: nothing. CLR 0.20 per face (lap, seat, heel, cheeks, pin bore) is UNVERIFIED. No library.
// CNC "hand": a router cuts each plate's half lap from one face (the end plate lying top down) and the square pin
// bore, with dogbones only where BIT_D fits the bore (SCALE >= ~8); below that the bore is drilled, chisel-squared.
// Saw and chisel: the hip's seat and plumb heel, its backed top (planed to both roof planes), its pin bore, and the
// jacks' compound cheeks (plumb, 45 deg in plan) and plumb feet.
// Print (PETG): plates +z (side) and top down (end); hip on its -y side; each jack on its cheek, so its fit face is
// on the bed (trim elephant foot) and one side climbs at 45 deg; pin lying. Watch the hip toe and the jack arrises.
SCALE = 2.5;            // mm per inch of the real timber (page sc); -D SCALE=25.4 is full size
PLATE_W = 6*SCALE;      // mm plate width (6x6)
PLATE_H = 6*SCALE;      // mm plate height
PLATE_L = 31*SCALE;     // mm each plate's length from the outer corner
HIP_W = 4*SCALE;        // mm hip thickness (4x10)
HIP_D = 10*SCALE;       // mm hip depth, plumb, on its centre line
HIP_RUN = 36*SCALE;     // mm hip length in plan from the outer corner
JACK_W = 3*SCALE;       // mm jack thickness (3x6)
JACK_D = 6*SCALE;       // mm jack depth square to its slope
JACK_AT = 22*SCALE;     // mm each jack's centre line from the corner, along its plate
NOTCH = 1*SCALE;        // mm hip heel below the plate tops
PIN = 0.75*SCALE;       // mm square corner pin side
PROUD = 1.5*SCALE;      // mm pin standing past the side plate's bottom and the hip's top
RISE = 9;               // common pitch, rise per 12 of run (9:12)
CLR = 0.20;             // mm clearance per face, UNVERIFIED
BIT_D = 6.35;           // mm router bit, 1/4 in
DOGBONE = true;         // false: square pin bore corners in the plates at every scale
PART = "all";           // side_plate | end_plate | hip | side_jack | end_jack | pin | all | none
POSE = 0;               // 0 = assembled; 1 = taken apart: pin, side jack, end jack, hip, end plate lift in turn

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module hip_rafter(scale=SCALE, plate_w=PLATE_W, plate_h=PLATE_H, plate_l=PLATE_L, hip_w=HIP_W, hip_d=HIP_D,
        hip_run=HIP_RUN, jack_w=JACK_W, jack_d=JACK_D, jack_at=JACK_AT, notch=NOTCH, pin=PIN, proud=PROUD,
        rise=RISE, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    w = plate_w;  H = plate_h;  L = plate_l;  W = hip_w;  h = hip_d;  R = hip_run;  c = clr;
    m = rise/12;  t = m/sqrt(2);                                 // common and hip pitch, rise per run
    seat = sqrt(2)*(w + c) + W/2;                                // heel: CLR square to both plates' inner faces
    B = H + c + h - t*seat - notch;                              // hip ridge height at u=0
    pu = w/sqrt(2);  r = pin/2 + c;  bore = 2*r;                 // pin at the plates' square, bore side
    rh = jack_d*sqrt(1 + m*m);                                   // jack depth, plumb
    pin_top = B + t*(pu + r) + proud;
    neck = B - t*W/2 - H - c;                                    // wood over the seat at the hip toe's arris
    j0 = w + c;  j1 = jack_at - jack_w/2;  j2 = jack_at + jack_w/2;
    cheek = W/sqrt(2) + c*sqrt(2);                               // page frame: jack cheek on y = x - cheek
    jack_short = j1 - cheek - j0;  jack_long = j2 - cheek - j0;
    rb = bit_d/2;  routed = dogbone && bore >= bit_d;            // the bit only reaches a bore it fits
    BIG = 4*(L + R + H + h);
    function stage(k) = min(1, max(0, POSE*5 - k));
    lift_pin = (pin_top + H)*stage(0);  lift_sj = 4*H*stage(1);  lift_ej = 4*H*stage(2);
    lift_hip = 2*H*stage(3);  lift_ep = 2*H*stage(4);
    assert(POSE >= 0 && POSE <= 1);
    assert(neck >= 2, "under 2 mm of hip over the seat at the toe");
    assert(jack_short >= 2, "jack head's short side under 2 mm");
    assert(pu + r < seat, "pin bore leaves the hip seat");
    assert(B - rh + m*j0 > H, "a jack foot drops onto the side plate");
    assert(h - rh >= m*cheek/2, "a jack's cheek runs below the hip's side");
    assert(sqrt(2)*j1 - cheek/sqrt(2) > seat, "a jack lands on the hip's seat");

    module bore_cut(routed_corners) {                            // square bore on the pin, through everything
        translate([pu - r, -r, -BIG/2]) cube([bore, bore, BIG]);
        // Dogbones: the bit's centre in the bore (the cut-away), on each corner's bisector, its edge 0.05 past.
        if (routed_corners) for (sx = [-1, 1], sy = [-1, 1])
            translate([pu + sx*(r - (rb - 0.05)/sqrt(2)), sy*(r - (rb - 0.05)/sqrt(2)), -BIG/2])
                cylinder(r=rb, h=BIG, $fn=32);
    }
    module side_plate() difference() {                           // full height past the lap, lap's bottom half
        rotate([0, 0, -45]) union() {
            cube([L, w, H/2]);
            translate([w + c, 0, 0]) cube([L - w - c, w, H]);
        }
        bore_cut(routed);
    }
    module end_plate() translate([0, 0, lift_ep]) difference() { // lap's top half over the side plate's lap
        rotate([0, 0, -45]) union() {
            translate([0, 0, H/2 + c]) cube([w, L, H/2 - c]);
            translate([0, w + c, 0]) cube([w, L - w - c, H]);
        }
        bore_cut(routed);
    }
    module hip() translate([0, 0, lift_hip]) difference() {
        // The backed section (u, v) extruded along the hip and sheared up its pitch: z = s + t*u.
        multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [t, 0, 1, 0]]) rotate([90, 0, 90]) linear_extrude(R)
            polygon([[-W/2, B - h], [W/2, B - h], [W/2, B - t*W/2], [0, B], [-W/2, B - t*W/2]]);
        translate([-1, -W, -BIG/2]) cube([seat + 1, 2*W, BIG/2 + H + c]);   // the level seat and plumb heel
        bore_cut(false);
    }
    module jack_plan() polygon([[j1, j0], [j2, j0], [j2, j2 - cheek], [j1, j1 - cheek]]);   // page frame
    module side_jack(lift) translate([0, 0, lift]) rotate([0, 0, -45])
        multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [0, m, 1, 0]]) translate([0, 0, B - rh]) linear_extrude(rh) jack_plan();
    module pin_part() translate([pu - pin/2, -pin/2, -proud + lift_pin]) cube([pin, pin, pin_top + proud]);

    if (PART == "side_plate" || PART == "all") side_plate();
    if (PART == "end_plate" || PART == "all") end_plate();
    if (PART == "hip" || PART == "all") hip();
    if (PART == "side_jack" || PART == "all") side_jack(lift_sj);
    if (PART == "end_jack" || PART == "all") mirror([0, 1, 0]) side_jack(lift_ej);
    if (PART == "pin" || PART == "all") pin_part();

    // Analytic volumes, by hand (shear keeps volume). Default scale: no dogbones in the bores.
    v_dogs = routed ? 4*rb*rb*(PI/2 - 1) : 0;                    // four circular segments per unit height
    v_side = (w + c)*w*H/2 + (L - w - c)*w*H - (bore*bore + v_dogs)*H/2;
    v_end = w*(w + c)*(H/2 - c) + w*(L - w - c)*H - (bore*bore + v_dogs)*(H/2 - c);
    v_hip = (W*h - t*W*W/4)*R - W*(notch*seat + t*seat*seat/2) - (bore*bore*(B + t*pu - H - c) - 2*t*r*r*r);
    v_jack = jack_w*(jack_short + jack_long)/2*rh;
    v_pin = pin*pin*(pin_top + proud);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"side_plate\",\"end_plate\",\"hip\",\"side_jack\",\"end_jack\",\"pin\"],",
        "\"bear\":[[\"side_plate\",\"end_plate\"],[\"hip\",\"side_plate\"],[\"hip\",\"end_plate\"],",
        "[\"side_jack\",\"hip\"],[\"end_jack\",\"hip\"],[\"pin\",\"side_plate\"],[\"pin\",\"end_plate\"],[\"pin\",\"hip\"]],",
        "\"moves\":[\"pin\",\"side_jack\",\"end_jack\",\"hip\",\"end_plate\"],\"stays\":[\"side_plate\"],",
        "\"print\":{\"side_plate\":\"+z\",\"end_plate\":\"-z\",\"hip\":\"+y\",\"side_jack\":\"-y\",\"end_jack\":\"+y\",",
        "\"pin\":\"+y\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"side_plate\":", v_side, ",\"end_plate\":", v_end, ",\"hip\":", v_hip,
        ",\"side_jack\":", v_jack, ",\"end_jack\":", v_jack, ",\"pin\":", v_pin, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", scale, " pitch=", rise, ":12 hip_pitch=", t*12, ":12 plate=", w, "x", H,
        "x", L, " hip=", W, "x", h, " run=", R, " seat=", seat, " ridge_at_toe=", B, " notch=", notch,
        " neck=", neck, " jack=", jack_w, "x", jack_d, " jack_plumb=", rh, " jack_short=", jack_short,
        " jack_long=", jack_long, " pin=", pin, " bore=", bore, " pin_len=", pin_top + proud,
        " lap_gap=", c, " seat_gap=", c, " heel_gap=", c, " cheek_gap=", c, " pin_gap=", c,
        " bore_routed=", routed ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
hip_rafter(EMIT=true);
