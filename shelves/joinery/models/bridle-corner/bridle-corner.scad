// A1-08 / A2-06 / A4-16 corner bridle (Schlitz und Zapfen): a fork and a tenoned rail. mm. 2026-10-19.
// Load: shear and racking in the frame plane, carried by the tenon's two faces on the cheeks' inner faces (z);
// the shoulders stop the slide on the cheek ends (y). No tension along the rail without a pin. No library.
// From web/model.js: 20 square, legs 70, slot = stock/3, cheeks share the rest, tenon = slot - 2*CLR, fork
// along +x, rail along +y, the rail slides +y out of the fork. CHOSEN here: slot depth STOCK + CLR (the page's
// tenon was STOCK - CLR long) so the tenon is full width and the outer faces sit flush; OPEN 42 is the explode.
// CNC "1", one setup each: fork on its y face, the slot cut through as a profile; rail on its x face, the cheek
// waste cut through as a profile. Every inside corner (the slot's two, the rail's two shoulder roots): a BIT_D
// dogbone centred in the cut-away on the bisector, its edge 0.05 mm past the corner. DOGBONE=false: square, hand-cut.
// 1/8 in bit: a 1/4 in bit's bones would leave about 1 mm of each 6.9 mm shoulder flat, and eat the slot bottom.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Print (PETG): both as their CNC profile, extruded: fork on its y face (+y), rail on its x face (+x), so no
// overhang; dogbones print as vertical holes and every fitted face is a perimeter wall. Two colours, as the page.
STOCK = 20;          // mm square section of both members; coupon is full size for light frames (-D STOCK=38.1 is a 2x2)
LEN = 3.5*STOCK;     // mm each leg of the L, including the joint (page 70 at STOCK 20)
TENON_FRAC = 1/3;    // slot width as a fraction of STOCK (the 1/3 rule)
CLR = 0.20;          // mm clearance per face: tenon faces, slot bottom, shoulders. UNVERIFIED
OPEN = 2.1*STOCK;    // mm the rail slides out along +y at POSE 1 (page explode 42 at STOCK 20)
BIT_D = 3.175;       // mm router bit (1/8 in, see header)
DOGBONE = true;      // true: relieved inside corners for the bit; false: square hand-cut corners
PART = "all";        // fork | rail | all | none
POSE = 0;            // 0 = assembled, every fitted face CLR apart; 1 = rail withdrawn OPEN along +y
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module bridle_corner(stock=STOCK, len=LEN, tenon_frac=TENON_FRAC, clr=CLR, open=OPEN, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    S = stock;  r = bit_d/2;  k = (r - 0.05)/sqrt(2);    // dogbone centre offset from its corner, each axis
    slot = S*tenon_frac;                         // fork slot width, z
    cheek = (S - slot)/2;                        // each fork cheek, z
    tenon = slot - 2*clr;                        // rail tenon thickness, z
    z0 = cheek + clr;                            // tenon's lower face
    depth = S + clr;                             // slot depth along x; the tenon end sits CLR off its bottom
    pull = open*POSE;                            // the rail slides +y; the fork is the datum
    bite = k + sqrt(r*r - k*k);                  // a dogbone's reach along each wall from its corner
    fork_wall = cheek - (r - k);                 // fork stock left under a slot dogbone
    lip = z0 - bite;                             // rail shoulder left flat beside its dogbone
    glue = 2*S*S + tenon*S;                      // two cheek faces and the tenon end
    assert(POSE >= 0 && POSE <= 1);
    assert(len >= S + 10, "leg shorter than the joint plus a 10 mm tail");
    assert(tenon >= 1.2 && cheek >= 1.2, "tenon or cheek under three 0.4 mm lines");
    assert(open >= S + clr, "OPEN does not withdraw the tenon from the fork");
    assert(!dogbone || slot >= bit_d, "the bit does not fit the slot");
    assert(!dogbone || fork_wall >= 0.8, "a slot dogbone leaves under two lines of fork stock");
    assert(!dogbone || lip >= 1.5, "a shoulder dogbone leaves under 1.5 mm of shoulder flat: use a smaller bit");

    module fork() difference() {
        cube([len, S, S]);
        translate([-EPS, -EPS, cheek]) cube([depth + EPS, S + 2*EPS, slot]);
        if (dogbone) for (c = [[cheek, -1], [S - cheek, 1]])
            translate([depth - k, -EPS, c[0] - c[1]*k]) rotate([-90, 0, 0]) cylinder(r=r, h=S + 2*EPS, $fn=48);
    }
    module rail() translate([0, clr + pull, 0]) difference() {
        cube([S, len, S]);
        translate([-EPS, -EPS, -EPS]) cube([S + 2*EPS, S + EPS, z0 + EPS]);
        translate([-EPS, -EPS, z0 + tenon]) cube([S + 2*EPS, S + EPS, S - z0 - tenon + EPS]);
        if (dogbone) for (z = [z0 - k, z0 + tenon + k])
            translate([-EPS, S - k, z]) rotate([0, 90, 0]) cylinder(r=r, h=S + 2*EPS, $fn=48);
    }
    if (PART == "fork" || PART == "all") fork();
    if (PART == "rail" || PART == "all") rail();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"fork\",\"rail\"],\"bear\":[[\"fork\",\"rail\"]],",
        "\"moves\":[\"rail\"],\"stays\":[\"fork\"],",
        "\"print\":{\"fork\":\"+y\",\"rail\":\"+x\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", S, " len=", len, " slot=", slot, " tenon=", tenon, " cheek=", cheek,
        " tenon_z0=", z0, " slot_depth=", depth, " engagement=", S, " shoulder_gap=", clr, " end_gap=", clr,
        " glue_mm2=", glue, " pull=", pull, " open=", open, " dogbone=", dogbone ? 1 : 0,
        " fork_wall_under_bone=", fork_wall, " shoulder_lip=", lip, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", S, "}"));
}
bridle_corner(EMIT=true);
