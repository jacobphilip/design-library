// A6-07 dragon-beam corner connection: plates half-lapped at the corner, a diagonal beam housed into both, a hip foot
// seated on it, a peg down through each end. mm. 2026-10-20. Frame: +x along the hip away from the corner, y along
// the beam, beam centre at x=y=0; the plates run at 45° (the page's frame turned -45° about z).
// Load: the hip thrusts -z and -x. The seat (beam top) stops -z; the heel on the beam's corner face (-x) stops -x;
// the corner-side cheek of each housing carries that into both plates. Pegs retain uplift only. No library.
// From web/model.js (typical, at 2.5 mm/in): 6x6 plates, 5x6 beam, 4x8 hip foot, 3/4 pegs, 2 in housings, 8/12.
// CHOSEN here: the page's fixed 6 mm from the lap's inner corner to the beam is GAP 2.4 in, so it scales; bores are
// round (drillable), Ø = peg diagonal + 2 CLR, the square peg's arrises bear. MEASURED: nothing. CLR 0.2 UNVERIFIED.
// CNC "1" graded, but the end plate needs 2 setups: (A) top up, housing + bore; (B) flipped, its corner lap. Side
// plate, top up: lap, housing, bore. Beam: top up, profile + bores. Hip foot: on its side, profile. Four housing
// corners and the hip's heel/seat corner are dogboned. At this scale the far-cheek dogbone eats the short far cheek
// (DERIVED far_cheek); the corner-side cheek carries the load and the pegs locate. Bores want a drill, not BIT_D.
// Print (PETG): side plate +z; beam +z; hip foot on its -y side; pegs lying on -x. End plate -z (lap on the bed):
// its housing floor prints as a bridge between the cheeks, open at the plate's inner face. Gate 7 will call that
// a ledge (~half the housing width); Jacob accepted it (supports). +z instead leaves the whole lap in mid-air.
// Thin spots: plate outside each housing (DERIVED wall), the hip heel left under the dogbone (heel_bear).
SCALE = 2.5;         // mm per inch of the real timber (page 2.5; -D SCALE=25.4 is full size)
PW = 6;              // in plate width (y of the side plate)
PH = 6;              // in plate height
PL = 28;             // in plate length from the outer corner
DW = 5;              // in dragon beam width
DH = 6;              // in dragon beam height
HD = 2;              // in housing depth into each plate
HW = 4;              // in hip foot width
HH = 8;              // in hip depth, square to its slope
RISE = 8;            // in per 12 common pitch; the hip rises RISE/12/sqrt(2)
TOE = 3;             // in hip toe past the heel, toward the corner
STUB = 11;           // in hip stub past the seat, away from the corner
BITE = 2.4;          // in heel drop below the beam top
REL = 1.6;           // in plate left outside each beam end (page)
GAP = 2.4;           // in square from the lap's inner corner to the beam's corner face (CHOSEN: page's 6 mm at 2.5)
PEG = 0.75;          // in square peg side
PROUD = 1.5;         // in peg past the plate bottom and the beam top
CLR = 0.20;          // mm per face: lap, cheeks, floor, end, seat, heel, bores; UNVERIFIED; never scales
BIT_D = 6.35;        // mm router bit (1/4 in); never scales
DOGBONE = true;      // true: dogbone every inside vertical corner; false: square, hand-cut
PART = "all";        // side_plate | end_plate | beam | hip_foot | side_peg | end_peg | all | none
POSE = 0;            // 0 = assembled and pegged, 1 = both pegs withdrawn straight up, clear of the beam
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module dragon_beam(scale=SCALE, pw=PW, ph=PH, pl=PL, dw=DW, dh=DH, hd=HD, hw=HW, hh=HH, rise=RISE, toe=TOE,
        stub=STUB, bite=BITE, rel=REL, gap=GAP, peg=PEG, proud=PROUD, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;  r2 = sqrt(2);
    w = pw*k;  H = ph*k;  L = pl*k;  bw = dw*k;  bh = dh*k;  hdep = hd*k;  hwid = hw*k;  hdp = hh*k;
    Hf = H - hdep;                                   // housing floor
    S = 2*w + bw/r2 + gap*k*r2;                      // page frame: beam centre at (S/2, S/2)
    Y0 = bw/2 - S/r2 + rel*k*r2;  Y1 = -Y0;          // beam ends (side plate at Y0)
    Yin = (w - S/2)*r2;                              // beam centreline meets the side plate's inner face
    Yp = (Y0 + Yin)/2;                               // side peg; the end peg is at -Yp
    p = peg*k;  R = p/r2 + c;  pr = proud*k;         // peg side, bore radius, proud
    zB = Hf + c;  zT = zB + bh;                      // beam bottom and top
    t = (rise/12)/r2;  sec = sqrt(1 + t*t);          // hip slope along x
    Xh = -bw/2 - c;  Xs = bw/2;  Xt = Xh - toe*k;  Xe = Xs + stub*k;
    zS = zT - bite*k;  zSeat = zT + c;  zE = zSeat + (Xe - Xs)*t;  zTopE = zE + hdp*sec;  zTopT = zTopE - t*(Xe - Xt);
    hip = [[Xt, zS], [Xh, zS], [Xh, zSeat], [Xs, zSeat], [Xe, zE], [Xe, zTopE], [Xt, zTopT]];
    hx = bw/2 + c;                                   // housing half width
    rb = bit_d/2;  o = (rb - 0.05)/r2;               // dogbone radius; centre offset per axis, edge 0.05 past the corner
    bite_along = o + sqrt(rb*rb - o*o);              // how far a dogbone runs along each wall from its corner
    wall = rel*k - c*r2;                             // plate outside the housing end
    far_cheek = Yin - hx - (Y0 - c);  near_cheek = Yin + hx - (Y0 - c);
    heel_bear = (zSeat - o - sqrt(rb*rb - o*o)) - zS; // heel face left below the dogbone (whole heel if no dogbone)
    withdraw = zT + pr + H;                          // page liftP: the peg's foot clears the beam top
    up = withdraw*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 1.2, "plate outside a housing is under three 0.4 mm lines");
    assert(Hf >= 1.2 && H/2 >= 1.2, "wood under the housing or the lap is too thin");
    assert(zS > H, "the hip's toe hits the plates");
    assert(zTopT - zS >= 2, "hip toe under 2 mm");
    assert(Yp - R - (Y0 - c) >= 1.2 && Yin - Yp >= R*r2, "peg bore breaks out of the beam end or the plate");
    assert(bw/2 - R >= 1.2, "peg bore leaves under 1.2 mm of beam");
    assert(!dogbone || heel_bear >= 1, "the heel dogbone leaves under 1 mm of heel");

    module page() rotate([0, 0, -45]) translate([-S/2, -S/2, 0]) children();
    module bore(y) translate([0, y, -pr - EPS]) cylinder(r=R, h=zT + 2*pr + 2*EPS);
    // Housing open toward the inner face; s = -1 cuts the side plate's (end at Y0), s = +1 the end plate's (at Y1).
    module housing(s) {
        ye = s < 0 ? Y0 - c : Y1 + c;
        translate([-hx, min(ye, 0), Hf]) cube([2*hx, abs(ye), H - Hf + EPS]);
        if (dogbone) for (sx = [-1, 1])
            translate([sx*(hx - o), ye - s*o, Hf]) cylinder(r=rb, h=H - Hf + EPS);
    }
    module side_plate() difference() {
        page() difference() {
            cube([L, w, H]);
            translate([-EPS, -EPS, H/2]) cube([w + c + EPS, w + 2*EPS, H/2 + EPS]);
        }
        housing(-1);  bore(Yp);
    }
    module end_plate() difference() {
        page() difference() {
            cube([w, L, H]);
            translate([-EPS, -EPS, -EPS]) cube([w + 2*EPS, w + c + EPS, H/2 + c + EPS]);
        }
        housing(1);  bore(-Yp);
    }
    module beam() difference() {
        translate([-bw/2, Y0, zB]) cube([bw, Y1 - Y0, bh]);
        bore(Yp);  bore(-Yp);
    }
    module hip_foot() rotate([90, 0, 0]) linear_extrude(height=hwid, center=true) difference() {
        polygon(hip);
        if (dogbone) translate([Xh + o, zSeat - o]) circle(r=rb);
    }
    module pegp(y) translate([-p/2, y - p/2, -pr + up]) cube([p, p, zT + 2*pr]);

    if (PART == "side_plate" || PART == "all") side_plate();
    if (PART == "end_plate" || PART == "all") end_plate();
    if (PART == "beam" || PART == "all") beam();
    if (PART == "hip_foot" || PART == "all") hip_foot();
    if (PART == "side_peg" || PART == "all") pegp(Yp);
    if (PART == "end_peg" || PART == "all") pegp(-Yp);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"side_plate\",\"end_plate\",\"beam\",\"hip_foot\",\"side_peg\",\"end_peg\"],",
        "\"bear\":[[\"side_plate\",\"end_plate\"],[\"beam\",\"side_plate\"],[\"beam\",\"end_plate\"],[\"hip_foot\",\"beam\"],",
        "[\"side_peg\",\"beam\"],[\"side_peg\",\"side_plate\"],[\"end_peg\",\"beam\"],[\"end_peg\",\"end_plate\"]],",
        "\"moves\":[\"side_peg\",\"end_peg\"],\"stays\":[\"side_plate\",\"end_plate\",\"beam\",\"hip_foot\"],",
        "\"print\":{\"side_plate\":\"+z\",\"end_plate\":\"-z\",\"beam\":\"+z\",\"hip_foot\":\"+y\",\"side_peg\":\"+x\",",
        "\"end_peg\":\"+x\"},\"print_accept\":{\"end_plate\":{\"kind\":\"ledge\",\"upto\":7.79,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer supports under the housing floor, cleaned after\"}},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " plate=", w, "x", H, "x", L, " beam=", bw, "x", bh, "x", Y1 - Y0,
        " housing=", 2*hx, " deep=", hdep, " engagement=", hdep - c, " under_housing=", Hf, " wall=", wall,
        " near_cheek=", near_cheek, " far_cheek=", far_cheek, " dogbone_along=", dogbone ? bite_along : 0,
        " lap=", H/2, " peg=", p, " peg_len=", zT + 2*pr, " bore_d=", 2*R, " peg_y=", Yp,
        " hip_slope=", t, " seat=", Xs - Xh, " heel=", zSeat - zS, " heel_bear=", dogbone ? heel_bear : zSeat - zS - c,
        " heel_clear=", zS - H, " toe_neck=", zTopT - zS, " withdraw=", up, " of ", withdraw, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
dragon_beam(EMIT=true);
