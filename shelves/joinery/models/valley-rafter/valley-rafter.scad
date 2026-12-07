// A6-41 valley rafter and two jacks, the inside plate corner. mm. 2026-10-20.
// Load -z: each jack hangs on two wire pins (the nails), driven through its cheek into the valley, in
// shear; its cheek only locates, CLR off the valley's. The valley's level seat bears on both plate tops;
// the end plate's lap bears on the side plate. The square pin only locates. No library. Inches and the
// pitch are web/model.js; CLR does not scale. CHOSEN: the nails, ASTM A228 wire Ø1.2 cut to length.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "hand": a saw cuts the compound jack cheeks and the backed valley top; a chisel pares the square
// pin bore; the nail holes are drilled square to the cheek. At coupon scale the bore and the heel are
// smaller than BIT_D, so DOGBONE cuts no corner.
// Print (PETG). The page frame is turned -45 deg so the valley lies on X: side plate on its bottom (+z);
// end plate on its top (-z), so the lap is a foot and not a ledge; valley on the -y cheek (+y); pin on a
// side (+x). Jacks as modelled (+z), each on a corner edge, soffit 53 deg off vertical (15 % overhang; on the
// cheek its 45 deg sides fail at 27 %). BRIM THE JACKS (Jacob, 2026-10-21): a corner-edge start needs one.
SCALE = 2.5;         // mm per inch; the page's sc (-D SCALE=25.4 is full size, and it will not fit the bed)
PW = 6;              // in, plate width, a 6x6 (page)
PH = 6;              // in, plate height (page)
PL = 18;             // in, each plate's length past the corner (page)
HW = 4;              // in, valley width, a 4x10 (page)
HH = 10;             // in, valley depth (page)
RW = 3;              // in, jack thickness, a 3x6 (page)
RH = 6;              // in, jack depth square to the roof (page)
RUN = 36;            // in, valley run along its centre line (page)
JACK = 14;           // in, jack foot station along the valley (page)
NOTCH = 1;           // in, birdsmouth depth: soffit below the seat at the heel (page)
PEG = 0.75;          // in, square pin side (page)
PROUD = 1.5;         // in, pin left proud of the plates below and of the valley above (page)
RISE = 9;            // roof pitch, inches of rise per 12 of run (page)
CLR = 0.20;          // mm per face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit, 1/4 in; does not scale
DOGBONE = true;      // true: relieve inside corners the bit can enter; none qualify at SCALE 2.5
NAIL_D = 1.2;        // mm bought wire nail, ASTM A228 music wire; does not scale
PART = "all";        // side_plate | end_plate | valley | side_jack | end_jack | pin | nail_s1 | nail_s2
                     // | nail_e1 | nail_e2 | all | none
POSE = 0;            // 0 = assembled; to 0.25 the nails draw out; to 1 pin, jacks, valley and end plate lift
EPS = 0.02;          // mm, union overlap so shared faces are a volume

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module valley_rafter(sc=SCALE, pw=PW, ph=PH, pl=PL, hw=HW, hh=HH, rw_in=RW, rh_in=RH, run=RUN, jack=JACK,
        notch=NOTCH, peg_in=PEG, proud_in=PROUD, rise=RISE, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        nail_d=NAIL_D, PART=PART, POSE=POSE, eps=EPS, EMIT=false) {
    k = sc;  c = clr;  m = rise/12;  t = m/sqrt(2);
    w = pw*k;  H = ph*k;  L = pl*k;  W = hw*k;  h = hh*k;  R = run*k;  J = jack*k;
    rw = rw_in*k;  notch_mm = notch*k;  peg = peg_in*k;  proud = proud_in*k;
    seat = sqrt(2)*w + W/2 + c*sqrt(2);                // heel corner c square off the plates' 45 deg inner faces
    B = H + c + h - t*seat - notch_mm;                 // centre-line top at the toe
    pu = w/sqrt(2);                                    // pin, centre of the lapped corner, along the valley
    bore = peg + 2*c;  a = bore/2;                     // square bore, CLR per face
    rhv = rh_in*k*sqrt(1 + m*m);                       // jack depth, vertical, so the slope thickness is RH
    d = W/sqrt(2);                                     // valley cheek, in the page's plan before the -45 turn
    neck = B - (H + c);                                // wood above the seat at the toe
    heel = notch_mm;                                   // plumb heel, seat down to the soffit
    // Page polygon, world XY, then turned -45 deg with the plates so the valley lies on X.
    q = [[J - rw/2 + d + c*sqrt(2), J - rw/2],
         [R, J - rw/2],
         [R, J + rw/2],
         [J + rw/2 + d + c*sqrt(2), J + rw/2]];
    jack_land = R - (J + rw/2 + d + c*sqrt(2));        // short edge of the jack, along its ridge end
    // Nails, in the side jack's page frame: square to its cheek at the cheek's middle, into the valley.
    nx = J + d + c*sqrt(2);  ny = J;  nzc = B - rhv/2 + m*nx;  ndz = rhv/5;
    ndir = [-1, 1, 0]/sqrt(2);                         // into the valley; world +y once turned
    n_in = rw/sqrt(2) + 1;                             // nail behind the cheek: through the jack, 1 past its side
    n_out = c + W/2 - 1;                               // nail past the cheek: into the valley, 1 short of its centre
    nr = nail_d/2;  nrh = nr + c/cos(180/16);          // hole: CLR between the flats of two 16-gons
    nu = (nx + ny)/sqrt(2);                            // the nails' station along the valley
    // POSE 0-0.25 the nails draw out; 0.25-1 the page's explode (pin clear, jacks H*4, valley and end plate H*2).
    pa = min(1, POSE/0.25);  pb = max(0, (POSE - 0.25)/0.75);
    n_pull = (n_in + n_out + 3)*pa;
    up_pin = (B + t*(pu + a) + proud + H)*pb;
    up_jack = H*4*pb;
    up_valley = H*2*pb;
    up_end = H*2*pb;
    peg_top = B + t*(pu + a) + proud;
    // Dogbone only where the 1/4 in bit can enter and still leave a face. Coupon scale qualifies for neither.
    rbit = bit_d/2;  bite = rbit*sqrt(2);
    bore_dog = dogbone && bore + 1e-9 >= bit_d;
    heel_dog = dogbone && heel > bite + 1;
    off = (rbit - 0.05)/sqrt(2);                       // centre inset: edge of the bit 0.05 mm past the corner
    span = max(L, R, w) * 2;
    assert(POSE >= 0 && POSE <= 1);
    assert(dogbone == true || dogbone == false);
    assert(PART == "all" || PART == "none" || PART == "side_plate" || PART == "end_plate"
        || PART == "valley" || PART == "side_jack" || PART == "end_jack" || PART == "pin"
        || PART == "nail_s1" || PART == "nail_s2" || PART == "nail_e1" || PART == "nail_e2");
    assert(neck >= 2, "under 2 mm of valley above the seat at the toe");
    assert(jack_land >= 2, "jack foot lands on the valley head");
    assert(seat + 1 < R, "the heel is past the valley head");
    assert(min(w, W, rw) >= 4, "a member is under 4 mm");
    assert(span < 256, "a member is longer than the bed");
    assert(!bore_dog || a > off, "dogbone centre leaves the bore");
    assert(B + t*(nu + 1 - c) >= nzc + ndz + nrh + 1, "upper nail hole within 1 mm of the valley's backed top");
    assert(H + c - heel + t*(nu - seat) <= nzc - ndz - nrh - 1, "lower nail hole within 1 mm of the valley soffit");
    assert(B - rhv + m*(nx + rw/2) <= nzc - ndz - nrh - 1, "lower nail hole within 1 mm of the jack soffit");

    module bore_cut() {
        translate([pu - a, -a, -proud - 1]) cube([bore, bore, peg_top + proud + 2]);
        if (bore_dog) for (sx = [-1, 1], sy = [-1, 1])
            translate([pu + sx*(a - off), sy*(a - off), -proud - 1])
                cylinder(r=rbit, h=peg_top + proud + 2, $fn=32);
    }
    // Page solids live in world XY (plates along the axes, valley on the diagonal). Turn -45 deg
    // about Z so the valley axis is +X and its -Y cheek is flat. Z, the load, is unchanged.
    module side_plate() difference() {
        rotate([0, 0, -45]) union() {
            translate([-L, 0, 0]) cube([L + w, w, H/2]);
            translate([-L, 0, H/2 - eps]) cube([L - c, w, H/2 + eps]);
        }
        bore_cut();
    }
    module end_plate() difference() {
        rotate([0, 0, -45]) union() {
            translate([0, -L, 0]) cube([w, L - c, H]);
            // Lap overlaps the stem by eps. Its underside stays at H/2+c, CLR above the side plate.
            translate([0, -c - eps, H/2 + c]) cube([w, w + c + eps, H/2 - c]);
        }
        bore_cut();
    }
    // Side profile (u, z): level seat, plumb heel, soffit at the valley pitch; extruded across v. The backing
    // removes everything above both top planes z = B + t*u +/- t*v, so the top is B + t*u + t*|v|.
    module valley_solid() difference() {
        rotate([90, 0, 0]) linear_extrude(W, center=true) polygon([[0, H + c], [seat, H + c],
            [seat, H + c - heel], [R, H + c - heel + t*(R - seat)], [R, B + t*R + t*W/2 + 1], [0, B + t*W/2 + 1]]);
        intersection_for (sv = [-1, 1]) multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [t, sv*t, 1, B], [0, 0, 0, 1]])
            translate([-1, -W, 0]) cube([R + 2, 2*W, 4*h]);
    }
    module side_tf() rotate([0, 0, -45]) children();
    // The page's end jack: rotate Z 90 then mirror X, which swaps the plan onto the other cheek.
    module end_tf() rotate([0, 0, -45]) scale([-1, 1, 1]) rotate([0, 0, 90]) children();
    // A rod along ndir through (nx, ny, z), from s0 behind the cheek to s1 past it.
    module nail_rod(z, s0, s1, r) translate([nx, ny, z] + s0*ndir) rotate([0, 0, 135]) rotate([0, 90, 0])
        cylinder(r=r, h=s1 - s0, $fn=16);
    module nail_holes() for (z = [nzc - ndz, nzc + ndz]) nail_rod(z, -n_in - 2, n_out + c, nrh);
    module valley() difference() {
        valley_solid();
        bore_cut();
        side_tf() nail_holes();
        end_tf() nail_holes();
        // Heel-to-seat corner: the bit sits in the air under the seat, on the toe side of the heel.
        if (heel_dog) translate([seat - off, 0, H + c - off]) rotate([90, 0, 0])
            cylinder(r=rbit, h=W + 2, center=true, $fn=32);
    }
    module jack_blank() {
        multmatrix([[1, 0, 0, 0], [0, 1, 0, 0], [m, 0, 1, 0], [0, 0, 0, 1]])
            translate([0, 0, B - rhv]) linear_extrude(rhv) polygon(q);
    }
    module side_jack() side_tf() difference() { jack_blank(); nail_holes(); }
    module end_jack() end_tf() difference() { jack_blank(); nail_holes(); }
    module nail(k) translate(-n_pull*ndir) nail_rod(k == 1 ? nzc - ndz : nzc + ndz, -n_in, n_out, nr);
    module pin() translate([pu - peg/2, -peg/2, -proud]) cube([peg, peg, peg_top + proud]);

    if (PART == "side_plate" || PART == "all") side_plate();
    if (PART == "end_plate" || PART == "all") translate([0, 0, up_end]) end_plate();
    if (PART == "valley" || PART == "all") translate([0, 0, up_valley]) valley();
    if (PART == "side_jack" || PART == "all") translate([0, 0, up_jack]) side_jack();
    if (PART == "end_jack" || PART == "all") translate([0, 0, up_jack]) end_jack();
    if (PART == "pin" || PART == "all") translate([0, 0, up_pin]) pin();
    if (PART == "nail_s1" || PART == "all") side_tf() nail(1);
    if (PART == "nail_s2" || PART == "all") side_tf() nail(2);
    if (PART == "nail_e1" || PART == "all") end_tf() nail(1);
    if (PART == "nail_e2" || PART == "all") end_tf() nail(2);

    n_dog = (bore_dog ? 4 : 0) + (heel_dog ? 1 : 0);
    lifted = ["end_plate", "valley", "side_jack", "end_jack", "pin"];
    nails = ["nail_s1", "nail_s2", "nail_e1", "nail_e2"];
    function jl(l) = str("[", cat([for (i = [0:len(l) - 1]) str(i ? "," : "", "\"", l[i], "\"")]), "]");
    function cat(l) = len(l) == 0 ? "" : str(l[0], cat([for (i = [1:1:len(l) - 1]) l[i]]));
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"side_plate\",\"end_plate\",\"valley\",\"side_jack\",\"end_jack\",\"pin\",",
        "\"nail_s1\",\"nail_s2\",\"nail_e1\",\"nail_e2\"],",
        "\"bear\":[[\"end_plate\",\"side_plate\"],[\"valley\",\"side_plate\"],[\"valley\",\"end_plate\"],",
        "[\"side_jack\",\"valley\"],[\"end_jack\",\"valley\"],[\"pin\",\"side_plate\"],[\"pin\",\"end_plate\"],[\"pin\",\"valley\"],",
        "[\"nail_s1\",\"side_jack\"],[\"nail_s1\",\"valley\"],[\"nail_s2\",\"side_jack\"],[\"nail_s2\",\"valley\"],",
        "[\"nail_e1\",\"end_jack\"],[\"nail_e1\",\"valley\"],[\"nail_e2\",\"end_jack\"],[\"nail_e2\",\"valley\"]],",
        "\"moves\":", jl(concat(lifted, nails)), ",\"stays\":", jl(concat(["side_plate"], lifted, nails)), ",",
        "\"motion_windows\":{", cat([for (n = lifted) str("\"", n, "_moves\":[0.25,1],\"", n, "_stays\":[[0,0.25]],")]),
        cat([for (i = [0:3]) str("\"", nails[i], "_moves\":[0,0.25],\"", nails[i], "_stays\":[[0.25,1]]", i < 3 ? "," : "")]), "},",
        "\"print\":{\"side_plate\":\"+z\",\"end_plate\":\"-z\",\"valley\":\"+y\",\"side_jack\":\"+z\",\"end_jack\":\"+z\",\"pin\":\"+x\"},",
        "\"bought\":", jl(nails), ",\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str(
        "scale=", k, " pitch=", rise, "/12 valley_pitch=", t*12, "/12",
        " plate=", w, "x", H, "x", L, " valley=", W, "x", h, " run=", R, " seat=", seat,
        " neck=", neck, " heel=", heel, " jack=", rw, "x", rh_in*k, " jack_land=", jack_land,
        " peg=", peg, " bore=", bore, " peg_top=", peg_top, " proud=", proud,
        " lift_pin=", up_pin, " lift_jack=", up_jack, " lift_valley=", up_valley, " lift_end=", up_end,
        " nail_d=", nail_d, " nail_hole_d=", 2*nrh, " nail_len=", n_in + n_out, " nail_in_valley=", n_out - c,
        " nail_spacing_z=", 2*ndz, " nail_station=", nu, " dogbone_corners=", n_dog, " bore_dog=", bore_dog ? 1 : 0, " heel_dog=", heel_dog ? 1 : 0,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 0, ",\"bit\":", bit_d, ",\"stock\":", h, "}"));
}
valley_rafter(EMIT=true);
