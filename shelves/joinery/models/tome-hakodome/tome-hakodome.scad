// A3-23 箱留 hakodome, an A1-11 留 tome mitre with a rabbeted stub tenon. mm. 2026-10-20. A runs +x, B +y, outer
// corner at the origin. Upper half (z >= MID): a 45° show mitre on x = y. Lower half: B keeps the corner square (the
// rabbet), slotted from below; A's stub tenon slides -x into that slot. Load: the tenon's cheeks and end take racking
// and the pull that opens the corner; the mitre is the show and takes no tension.
// From web/model.js: stock 20, thick 20, length 70, tenon 8 x 8 x MID-2·CLR in a mortise tenon+2·CLR wide, tenon+CLR
// deep; explode 32 along +x. Every proportion follows STOCK; CLR and BIT_D do not scale. No library.
// CHOSEN here, not on the page: the page closes the mitre at 0; here A rests SEAT = CLR·√2 out along x, so the mitre,
// rabbet floor and tenon sides sit CLR apart and the shoulder SEAT apart. A's tenon is its own wood up to MID under its
// own mitre half, and stops CLR short of MID only where it runs under B's half.  MEASURED: nothing. CLR UNVERIFIED.
// CNC "2", two setups per member. A, top face: the mitre half beyond x = y off to MID-CLR. A, bottom face: the lower
// half off to the shoulder x = STOCK, leaving the tenon (2 dogbones where its cheeks meet the shoulder), CLR off its
// underside. B, top face: the mitre half beyond x = y off to MID-CLR (the rabbet floor). B, bottom face: the slot,
// open below and at x = STOCK (2 dogbones at its back wall). DOGBONE=false is the square, hand-cut version.
// Print (PETG): B on its underside (+z), rabbet up, slot on the bed; A on its show face (-z), the tenon a wall.
// Ledges gated: A 0.9 mm, B 1.4 mm. Proves fit, not strength. 1/8 in bit: a 1/4 in bit's dogbones (A's at the shoulder,
// B's at the back) leave no flush cheek in common at coupon size (0.4-0.6 mm play); 1/8 in leaves 4.0 (DERIVED).
STOCK = 20;          // mm square section of each member (page 20; -D STOCK=38 is 38 mm frame stock, my example)
H = STOCK;           // mm member thickness, z (page 20)
LEN = 3.5*STOCK;     // mm each member from the outer corner (page 70)
TENON_W = 0.4*STOCK; // mm tenon width across A, y (page 8)
TENON_L = 0.4*STOCK; // mm tenon length into B, x (page 8)
CLR = 0.20;          // mm per face on the tenon, rabbet floor and mitre, UNVERIFIED
OPEN = 1.6*STOCK;    // mm A's withdrawal along +x at POSE 1 (page explode 32)
BIT_D = 3.175;       // mm router bit (1/8 in; see header)
DOGBONE = true;      // true: dogbone the four inside corners; false: square, hand-cut
PART = "all";        // frame_a | frame_b | all | none
POSE = 0;            // 0 = assembled, tenon seated and mitre closed; 1 = A withdrawn OPEN along +x
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tome_hakodome(stock=STOCK, h=H, len=LEN, tenon_w=TENON_W, tenon_l=TENON_L, clr=CLR, open=OPEN,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  mid = h/2;  tw = tenon_w;  tl = tenon_l;
    th = mid - 2*c;                    // tenon thickness where it runs under B's half (page)
    mW = tw + 2*c;  mD = tl + c;       // mortise width and depth (page)
    y0 = (s - tw)/2;  y1 = y0 + tw;    // tenon cheeks, y
    yLo = y0 - c;  yHi = y1 + c;       // slot walls, y
    xBack = s - mD;                    // slot back wall, x
    xT = s - tl;                       // tenon end in A's own frame
    seat = c*sqrt(2);                  // A's rest offset along x: the mitre gap is then c
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);  // dogbone centre on the bisector, edge 0.05 past the corner
    dx = seat + open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(th >= 1.2 && min(yLo, s - yHi, xBack) >= 1.2, "a wall or the tenon is under three 0.4 mm lines");
    assert(xT >= y0 && xT <= y1, "tenon end must cross the mitre line inside the tenon");
    assert(open > tl + c + seat, "OPEN does not clear the tenon from the slot");
    assert(!dogbone || min(y0 - 2*k, yLo - (r - k), xBack - (r - k)) >= 1.2, "a dogbone leaves under 1.2 mm");

    module frame_a() translate([dx, 0, 0]) difference() {
        cube([len, s, h]);
        // Setup A1, top face: the show mitre, x < y off down to MID - CLR.
        translate([0, 0, mid - c]) linear_extrude(h - mid + c + EPS)
            polygon([[-EPS, -EPS], [-EPS, s + EPS], [s + EPS, s + EPS]]);
        // Setup A2, bottom face: the lower half off to the shoulder, leaving the tenon CLR clear of the bed.
        difference() {
            translate([-EPS, -EPS, -EPS]) cube([s + EPS, s + 2*EPS, mid + EPS]);
            translate([xT, y0, c]) cube([tl + EPS, tw, mid]);
        }
        if (dogbone) for (yc = [y0 - k, y1 + k]) translate([s - k, yc, -EPS]) cylinder(r=r, h=mid + EPS);
    }
    module frame_b() difference() {
        cube([s, len, h]);
        // Setup B1, top face: the show mitre, x > y off down to MID - CLR: the rabbet floor A's half sits over.
        translate([0, 0, mid - c]) linear_extrude(h - mid + c + EPS)
            polygon([[-EPS, -EPS], [s + EPS, -EPS], [s + EPS, s + EPS]]);
        // Setup B2, bottom face: the slot, open below and at x = STOCK.
        translate([xBack, yLo, -EPS]) cube([mD + EPS, mW, mid + EPS]);
        if (dogbone) for (yc = [yLo + k, yHi - k]) translate([xBack + k, yc, -EPS]) cylinder(r=r, h=mid + EPS);
    }
    if (PART == "frame_a" || PART == "all") frame_a();
    if (PART == "frame_b" || PART == "all") frame_b();

    // Analytic volume of A: stock less its cuts. The tenon is th thick, plus a CLR layer fused under A's own half
    // (x >= y). Each dogbone bites one circular segment into the arm (MID tall) and one into the tenon (MID - CLR),
    // exact but for the 0.05 mm lens past the corner. B's dogbones straddle x = y, so B is analytic only without them.
    bite = k + sqrt(r*r - k*k);        // dogbone run along each wall from the corner
    seg = r*r*acos(k/r)*PI/180 - k*sqrt(r*r - k*k);
    tri_a = (y1 - xT)^2/2;             // tenon footprint with x < y
    v_a = (len - s)*s*h + s*s/2*(h - mid) + tl*tw*th + (tl*tw - tri_a)*c - (dogbone ? 2*seg*(2*mid - c) : 0);
    tri_b = (yHi - xBack)^2/2;         // slot footprint with x < y
    v_b = s*len*h - s*s/2*(h - mid + c) - (mW*mD*mid - (mW*mD - tri_b)*c);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"frame_a\",\"frame_b\"],\"bear\":[[\"frame_a\",\"frame_b\"]],",
        "\"moves\":[\"frame_a\"],\"stays\":[\"frame_b\"],",
        "\"print\":{\"frame_a\":\"-z\",\"frame_b\":\"+z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"frame_a\":", v_a, dogbone ? "" : str(",\"frame_b\":", v_b), "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " h=", h, " len=", len, " join_half=", mid, " tenon=", tw, "x", th,
        "x", tl, " mortise=", mW, "x", mid, "x", mD, " back_wall=", xBack, " cheeks=", yLo, " seat=", seat,
        " mitre_gap=", c, " rabbet_gap=", c, " shoulder_gap=", seat, " end_gap=", mD - tl + seat,
        " engagement=", tl - seat, " glue_area=", tw*th + 2*tl*th, " open=", open*POSE, " of ", open,
        " dogbone_corners=", dogbone ? 4 : 0, " dogbone_bite=", dogbone ? r - k : 0, " cheek_flush_overlap=",
        dogbone ? max(0, (s - bite + seat) - (xBack + bite)) : tl - seat, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
tome_hakodome(EMIT=true);
