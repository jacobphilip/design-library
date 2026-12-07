// A6-28 cruck apex, crossed type: two blades halved where they cross, one peg, ridge seated in the V. mm. 2026-10-20.
// Frame: blades in the xz plane crossing at the origin, thickness along y; left blade rises to +x, right is its mirror.
// Load: each blade's thrust along itself bears on the halving's shoulders (the dado walls, normal to the other
// blade); the ridge's weight -z bears on the two tips' upper faces; the peg only stops the blades parting along y.
// No library: cube/cylinder/polygon only. Proportions are web/model.js (2026-09-24): blade 1.25*STOCK deep,
// ridge side 0.6, tip 0.2, peg 0.15, peg proud 0.2, ridge length 2.5. MEASURED: nothing. CHOSEN here: CLR on
// the shoulders and seats too (model.js has 0), cheeks CLR apart in total (model.js 2*CLR), shaft length.
// CNC "1": each blade is a bar with a through dado pocketed from one face (left from +y, right from -y) and a
// drilled peg bore. The dado runs edge to edge, so it has no inside vertical corner and DOGBONE changes nothing.
// The bore is drilled (22.5 mm at full size can be helix-milled; the coupon's is under BIT_D). At RISE=12 the
// ridge is square stock set diagonally; at other pitches it is ripped at the blade angle, a saw cut.
// Print PETG: left blade on its -y face (+y), right on its +y face (-y), so the dado opens up and its shoulders
// are perimeters, not layer lines; ridge on its end (+y: a prism, no overhang at any pitch); peg lying (+z) on a
// flat cut 40 deg below its axis so its round underside never passes 45 deg. CLR 0.2 per face is UNVERIFIED.
// POSE withdraws the peg along -y; 0 = assembled. The timbers and the ridge stay; the ridge only sits.
STOCK = 20;            // mm blade thickness (y); 20 stands for 150 mm (-D STOCK=150 is the full 6x blade)
BLADE_D = 1.25*STOCK;  // mm blade depth across its length (250 mm at full size)
SHAFT_L = 2.6*STOCK;   // mm blade below the crossing, along the blade (coupon cut)
RIDGE = 0.6*STOCK;     // mm ridge purlin side
RIDGE_L = 2.5*STOCK;   // mm ridge length along y
TIP = 0.2*STOCK;       // mm blade tip beyond the ridge seat
PEG = 0.15*STOCK;      // mm peg diameter
PEG_PROUD = 0.2*STOCK; // mm peg proud of each blade face
RISE = 12;             // pitch, rise in 12 (cruck blades 9..18)
CLR = 0.20;            // mm clearance per face, UNVERIFIED: halving cheeks and shoulders, ridge seats, peg bore
BIT_D = 6.35;          // mm router bit
DOGBONE = true;        // no inside vertical corner exists in this joint; kept for the shelf's convention
PEG_FLAT = 40;         // deg below the peg axis where its print flat is cut
FN = 48;               // facets on the peg and bore
PART = "all";          // left_blade | right_blade | ridge | peg | all | none
POSE = 0;              // 0 = assembled and pegged, 1 = peg withdrawn clear along -y
EPS = 0.01;            // mm cut overshoot

// Blade-frame helpers: t along the blade, v across it, m = +1 left, -1 right.
module a6_28_frame(al, m) mirror([m < 0 ? 1 : 0, 0, 0]) rotate([0, -al, 0]) children();
module a6_28_bar(t0, t1, v, y0, y1, al, m) a6_28_frame(al, m) translate([t0, y0, -v]) cube([t1 - t0, y1 - y0, 2*v]);

module cruck_apex(stock=STOCK, blade_d=BLADE_D, shaft_l=SHAFT_L, ridge=RIDGE, ridge_l=RIDGE_L, tip=TIP, peg=PEG,
        peg_proud=PEG_PROUD, rise=RISE, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, peg_flat=PEG_FLAT, fn=FN,
        PART=PART, POSE=POSE, EMIT=false) {
    al = atan2(rise, 12);  ca = cos(al);  sa = sin(al);  ta = sa/ca;
    h = blade_d/2;  w = stock/2;  big = 4*(shaft_l + blade_d + ridge + tip);
    t4 = h*ta;  e = t4 + ridge + tip;                   // ridge seat starts at t4 on each tip's upper face; tip end e
    v0 = h/ca;                                           // the V's bottom: the upper faces meet at (0, v0)
    lift = clr/ca;                                       // ridge raised so each seat face sits clr off its blade
    rb = peg/2 + clr;                                    // bore radius
    kf = peg/2*sin(peg_flat);                            // peg flat below its axis
    y1 = w + peg_proud;  plen = 2*y1;  withdraw = plen + 1;
    cheek = w - clr/2;                                   // blade left over the halving
    notch_t = (h + clr + h*abs(cos(2*al)))/sin(2*al);   // furthest reach of the dado along a blade
    assert(POSE >= 0 && POSE <= 1);
    assert(rise >= 9 && rise <= 18, "cruck pitch is 9..18 in 12");
    assert(cheek >= 3, "under 3 mm of blade left at the halving");
    assert(e - notch_t >= 1, "the tip ends inside the other blade's dado");
    assert(rb < h/2, "peg bore too big for the halving");

    module blade(m) difference() {
        a6_28_bar(-shaft_l, e, h, -w, w, al, m);
        // the other blade's band grown by clr: a through dado, from +y on the left blade, from -y on the right
        if (m > 0) a6_28_bar(-big, big, h + clr, -clr/2, w + EPS, al, -1);
        else a6_28_bar(-big, big, h + clr, -w - EPS, clr/2, al, 1);
        rotate([90, 0, 0]) cylinder(r=rb, h=2*stock, center=true, $fn=fn);
    }
    module ridge_p() translate([0, ridge_l/2, v0 + lift]) rotate([90, 0, 0]) linear_extrude(ridge_l)
        polygon([[0, 0], [ridge*ca, ridge*sa], [0, 2*ridge*sa], [-ridge*ca, ridge*sa]]);
    module peg_p(d) translate([0, y1 - d, 0]) rotate([90, 0, 0]) linear_extrude(plen) intersection() {
        circle(d=peg, $fn=fn);
        translate([-peg, -kf]) square([2*peg, 2*peg]);
    }

    if (PART == "left_blade" || PART == "all") blade(1);
    if (PART == "right_blade" || PART == "all") blade(-1);
    if (PART == "ridge" || PART == "all") ridge_p();
    if (PART == "peg" || PART == "all") peg_p(withdraw*POSE);

    // Analytic volumes: bar less the dado (two strips crossing at 180-2*al) less the bore through the half left.
    R = peg/2;
    v_blade = (shaft_l + e)*blade_d*stock - blade_d*(blade_d + 2*clr)/sin(2*al)*(w + clr/2) - PI*rb*rb*(w - clr/2);
    v_ridge = 2*ridge*ridge*ca*sa*ridge_l;
    v_peg = (PI*R*R - (R*R*acos(kf/R)*PI/180 - kf*sqrt(R*R - kf*kf)))*plen;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"left_blade\",\"right_blade\",\"ridge\",\"peg\"],",
        "\"bear\":[[\"left_blade\",\"right_blade\"],[\"ridge\",\"left_blade\"],[\"ridge\",\"right_blade\"],",
        "[\"peg\",\"left_blade\"],[\"peg\",\"right_blade\"]],",
        "\"moves\":[\"peg\"],\"stays\":[\"left_blade\",\"right_blade\",\"ridge\"],\"clr\":", clr, ",",
        "\"print\":{\"left_blade\":\"+y\",\"right_blade\":\"-y\",\"ridge\":\"+y\",\"peg\":\"+z\"},\"bought\":[],",
        "\"analytic\":{\"left_blade\":", v_blade, ",\"right_blade\":", v_blade, ",\"ridge\":", v_ridge,
        ",\"peg\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " blade=", stock, "x", blade_d, " blade_l=", shaft_l + e,
        " angle=", al, " crotch=", 180 - 2*al, " cheek=", cheek, " dado_depth=", w + clr/2,
        " shoulder_len=", blade_d/sin(2*al), " ridge=", ridge, " ridge_l=", ridge_l, " seat_lift=", lift,
        " tip_beyond_seat=", tip, " peg=", peg, " bore=", 2*rb, " peg_len=", plen, " withdraw=", withdraw,
        " dogbones=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
cruck_apex(EMIT=true);
