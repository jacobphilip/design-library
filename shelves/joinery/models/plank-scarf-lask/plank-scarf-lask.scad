// A4-19 plank scarf (lask): two strakes feathered over LAP, two copper boat nails clenched over roves. mm. 2026-10-19.
// Laid flat, exterior +z, bow -x, stern +x: forward plank A's feather lies OVER aft plank B's, so its exposed
// edge (x=+LAP/2) faces aft and water runs over the seam. Not A4-19's hooked keel scarf: nothing here locks tension.
// Load: the scarf opening ±z is carried by the nail heads on A's top and the roves on B's underside (shank in
// tension); end pull is nail shear and friction. The sloped faces (CLR apart, normal) only locate. No library.
// From web/model.js (M75): 80 x 20 x 4 strakes, feather 30, square shank 3, head 7, cap 2, rivets at ±LAP/4.
// Strake sizes are proportions of THICK, default 1.5x the page; the bought nails and roves don't scale.
// CHOSEN, not from the page: TIP, a nib left on each feather (the page's true feather reaches 0 mm, under two
// lines; TIP=0 restores it); the bore drilled round, clearing the shank corners by CLR; the head drawn round Ø7.
// Bought: COPPER BOAT NAIL, 3 mm square shank (~11 SWG), Ø7 flat head, 12 mm long (grip 8.2 + one shank to
// nip and peen, not drawn), and a COPPER ROVE for it, 7 mm across, 3 mm hole (drawn flat 2 thick; real are domed).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE 0 riveted; POSE 1 nails out +z, roves off -z.
// CNC "hand": a router cuts each outline and drills both bores from the broad face (1 setup); the long feather
// slope is PLANED by hand and the TIP nib shoulder SAWN. No pocket corner, so DOGBONE cuts nothing.
// Print (PETG): each plank on its uncut broad face, slope up: B +z, A -z (exterior on the bed). Trim elephant
// foot at the nib; layers stair-step the slope. A fit coupon, not a watertight hull test.
THICK = 6;            // mm strake thickness; 1.5x the page's 4 (full size is the boat's plank, not given by the page)
LEN = 20*THICK;       // mm joined length along x (page 80 at THICK 4)
W = 5*THICK;          // mm strake width along y (page 20 at THICK 4)
LAP = 7.5*THICK;      // mm feather length along x (page 30 at THICK 4)
TIP = 1.2;            // mm nib left at each feather tip, three 0.4 lines (chosen; 0 = the page's true feather)
CLR = 0.20;           // mm per face: scarf gap, nib gap and bore-to-shank-corner clearance, UNVERIFIED
PIN = 3;              // mm nail shank, square side (page)
HEAD_D = 7;           // mm nail head diameter (page's head, drawn round)
HEAD_T = 2;           // mm nail head thickness (page's cap)
ROVE = 7;             // mm rove, square side (page's clench cap)
ROVE_T = 2;           // mm rove thickness (page's cap)
BORE_D = PIN*sqrt(2) + 2*CLR;  // mm drilled bore: the shank's diagonal plus CLR per side (chosen, see header)
DRAW_CLR = 0.05;      // mm a bought envelope is drawn under nominal where it seats on a printed face
OPEN = 22;            // mm hardware withdrawal at POSE 1 (the page's slider maximum)
BIT_D = 6.35;         // mm router bit; outside profiles only
DOGBONE = true;       // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";         // plank_a | plank_b | nail_a | nail_b | rove_a | rove_b | all | none
POSE = 0;             // 0 = riveted, clamped; 1 = nails withdrawn +z OPEN, roves -z OPEN
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module plank_scarf_lask(thick=THICK, len=LEN, w=W, lap=LAP, tip=TIP, clr=CLR, pin=PIN, head_d=HEAD_D,
        head_t=HEAD_T, rove=ROVE, rove_t=ROVE_T, bore_d=BORE_D, draw_clr=DRAW_CLR, open=OPEN, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = lap/2;
    m = (thick - 2*tip)/lap;             // feather slope, rise over run
    dz = clr*sqrt(1 + m*m) - clr*m;      // A's lift: with its CLR shift -x, the slope gap is CLR normal
    top = thick + dz;                    // A's top face: the nail heads seat here
    xs = [-lap/4, lap/4];                // rivets at the quarter points (page)
    grip = top + rove_t;                 // shank from head to the rove's outer face
    tb = function(x) tip + m*(x + s);                    // B's thickness at x
    ta = function(x) thick - tip - m*(x + clr + s);      // A's thickness at x
    thin = min(tb(xs[0] - bore_d/2), ta(xs[1] + bore_d/2));   // thinnest wood at a bore edge
    lig = (w - bore_d)/2;                // wood beside a bore, along y
    corner = (bore_d - pin*sqrt(2))/2;   // bore wall to shank corner
    head_lap = (head_d - bore_d)/2;      // head bearing ring beyond the bore
    rove_lap = (rove - bore_d)/2;        // rove bearing beyond the bore, at its flats
    lift = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(tip >= 0 && 2*tip < thick, "nibs leave no slope");
    assert(lap < len && lap/4 > bore_d/2 + 1.2, "a bore runs too close to a feather tip");
    assert(lig >= 1.2, "under three 0.4 mm lines beside a bore");
    assert(corner >= clr - 1e-6, "bore does not clear the shank corners");
    assert(head_d > bore_d && rove > bore_d, "head or rove falls through the bore");
    assert(lap/2 > rove, "the two roves collide");
    assert(bit_d > 0 && (dogbone == true || dogbone == false));

    module bores(z0, h) for (x = xs) translate([x, 0, z0 - 1]) cylinder(d=bore_d, h=h + 2);
    module xz(pts) translate([0, w/2, 0]) rotate([90, 0, 0]) linear_extrude(w) polygon(pts);
    // B, aft: feather rising from TIP at x=-s to thick-TIP at x=+s, then the sawn nib shoulder.
    module plank_b() difference() {
        xz([[-s, 0], [len/2, 0], [len/2, thick], [s, thick], [s, thick - tip], [-s, tip]]);
        bores(0, thick);
    }
    // A, forward: the same profile turned over, shifted CLR forward and dz up.
    module plank_a() difference() {
        translate([-clr, 0, dz])
            xz([[-len/2, 0], [-s, 0], [-s, tip], [s, thick - tip], [s, thick], [-len/2, thick]]);
        bores(dz, thick);
    }
    // Copper boat nail (PIN square shank, HEAD_D head) and copper rove (ROVE across, PIN hole): no standard; by spec.
    // Head and rove seat DRAW_CLR off the plank faces they bear on; the shank spans the drawn gap.
    module nail(x) translate([x, 0, lift]) {
        translate([-pin/2, -pin/2, -rove_t - draw_clr]) cube([pin, pin, grip + 2*draw_clr + 0.01]);
        translate([0, 0, top + draw_clr]) cylinder(d=head_d - 2*draw_clr, h=head_t);
    }
    module rovep(x) translate([x, 0, -lift - draw_clr]) difference() {
        translate([-rove/2 + draw_clr, -rove/2 + draw_clr, -rove_t]) cube([rove - 2*draw_clr, rove - 2*draw_clr, rove_t]);
        translate([-pin/2 - draw_clr, -pin/2 - draw_clr, -rove_t - 1]) cube([pin + 2*draw_clr, pin + 2*draw_clr, rove_t + 2]);
    }
    if (PART == "plank_a" || PART == "all") plank_a();
    if (PART == "plank_b" || PART == "all") plank_b();
    if (PART == "nail_a" || PART == "all") nail(xs[0]);
    if (PART == "nail_b" || PART == "all") nail(xs[1]);
    if (PART == "rove_a" || PART == "all") rovep(xs[0]);
    if (PART == "rove_b" || PART == "all") rovep(xs[1]);

    // Analytic volumes: each profile is thick*len/2; a bore through a planar slope removes pi r^2 x its mid height.
    ab = PI*(bore_d/2)^2;
    v_b = thick*len/2*w - ab*(tb(xs[0]) + tb(xs[1]));
    v_a = thick*len/2*w - ab*(ta(xs[0]) + ta(xs[1]));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plank_a\",\"plank_b\",\"nail_a\",\"nail_b\",\"rove_a\",\"rove_b\"],",
        "\"bear\":[[\"plank_a\",\"plank_b\"],[\"nail_a\",\"plank_a\"],[\"nail_b\",\"plank_a\"],",
        "[\"rove_a\",\"plank_b\"],[\"rove_b\",\"plank_b\"]],",
        "\"moves\":[\"nail_a\",\"nail_b\",\"rove_a\",\"rove_b\"],\"stays\":[\"plank_a\",\"plank_b\"],",
        "\"print\":{\"plank_a\":\"-z\",\"plank_b\":\"+z\"},\"bought\":[\"nail_a\",\"nail_b\",\"rove_a\",\"rove_b\"],",
        "\"clr\":", clr, ",\"analytic\":{\"plank_a\":", v_a, ",\"plank_b\":", v_b, "}}"));
    if (EMIT) echo("DERIVED", str("thick=", thick, " len=", len, " w=", w, " lap=", lap, " slope=1:", 1/m,
        " tip=", tip, " scarf_gap_normal=", clr, " a_lift=", dz, " scarf_mm2=", w*sqrt(lap*lap + (thick - 2*tip)^2) - 2*ab,
        " rivet_x=", xs, " bore_d=", bore_d, " corner_clr=", corner, " thinnest_at_bore=", thin, " ligament=", lig,
        " grip=", grip, " nail_buy_len_min=", grip + pin, " head_lap=", head_lap, " rove_lap=", rove_lap, " lift=", lift,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", thick, "}"));
}
plank_scarf_lask(EMIT=true);
