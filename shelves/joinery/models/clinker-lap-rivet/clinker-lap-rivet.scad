// A4-17 clinker lap (klinkbygging) + copper boat nail clenched over a rove. mm. 2026-10-19.
// Hull coupon laid flat, exterior +z: outer strake A laps over inner strake B by LAND along y; water runs +y
// off A's edge onto B. Load: the lap opening ±z is carried by the nail head on A's top face and the rove on
// B's underside, through the square shank in tension. The lap faces (CLR apart) only locate. No library.
// From web/model.js (2026-10): strakes 70 x 30 x 4, land 14, lap gap CLR, shank 3 square, head Ø8, rove 9
// square, head/rove 2 thick. Strake sizes are proportions of THICK; the nail and rove are bought and don't scale.
// CHOSEN, not from the page: the bore is DRILLED round, clearing the shank's corners by CLR (the page's 3.4
// square bore can't be routed or drilled); a boat builder drills a tighter pilot, size not given.
// Bought (envelopes, not printed): copper boat nail, square shank, and a copper rove (drawn as the page's flat
// square; real roves are domed). The peened end is drawn with the rove so POSE can withdraw both; a real
// clench is cut or drilled out. Grip echoed; buy the nail longer than it, nip off and peen over the rove.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE 0 riveted; POSE 1 nail out +z, rove off -z.
// CNC "1": each strake one setup from its top face: outside profile + one drilled hole. No inside corner, so
// DOGBONE cuts nothing.
// Print (PETG): both strakes flat on a broad face (+z), bore vertical, no bridge or overhang. Grain (x) in
// wood runs along the strake; layers here lie in the lap plane, so the clamp is through-layer compression.
THICK = 4;            // mm strake thickness; page coupon (full size is the boat's plank, not given by the page)
LEN = 17.5*THICK;     // mm strake length along x (page 70 at THICK 4)
W = 7.5*THICK;        // mm strake width along y (page 30 at THICK 4)
LAND = 3.5*THICK;     // mm overlap of A over B along y (page 14 at THICK 4)
CLR = 0.20;           // mm per face: lap gap and bore-to-shank-corner clearance, UNVERIFIED
PIN = 3;              // mm nail shank, square side (page)
HEAD_D = 8;           // mm nail head diameter (page)
HEAD_T = 2;           // mm nail head thickness (page's cap)
ROVE = 9;             // mm rove, square side (page)
ROVE_T = 2;           // mm rove thickness (page's cap)
CLENCH_D = 8;         // mm peened end diameter (page draws it at the head's size)
CLENCH_T = 2;         // mm peened end thickness (page's cap)
BORE_D = PIN*sqrt(2) + 2*CLR;  // mm drilled bore: the shank's diagonal plus CLR per side (chosen, see header)
DRAW_CLR = 0.05;      // mm a bought envelope is drawn under nominal where it seats on a printed face
OPEN = 25;            // mm hardware withdrawal at POSE 1 (the page's slider maximum)
BIT_D = 6.35;         // mm router bit; outside profile only
DOGBONE = true;       // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";         // plank_a | plank_b | nail | rove | all | none
POSE = 0;             // 0 = riveted, clamped; 1 = nail withdrawn +z OPEN, rove and clench -z OPEN
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module clinker_lap_rivet(thick=THICK, len=LEN, w=W, land=LAND, clr=CLR, pin=PIN, head_d=HEAD_D, head_t=HEAD_T,
        rove=ROVE, rove_t=ROVE_T, clench_d=CLENCH_D, clench_t=CLENCH_T, bore_d=BORE_D, draw_clr=DRAW_CLR,
        open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    za = thick + clr;                    // plank A's underside, CLR over B's top
    top = za + thick;                    // plank A's top face: the nail head seats here
    grip = top + rove_t;                 // shank from head to the rove's outer face
    lig = land/2 - bore_d/2;             // wood between the bore and each lap edge, along y
    corner = (bore_d - pin*sqrt(2))/2;   // bore wall to shank corner
    head_lap = (head_d - bore_d)/2;      // head bearing ring beyond the bore
    rove_lap = (rove - bore_d)/2;        // rove bearing beyond the bore, at its flats
    lift = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(land < w && lig >= 1.2, "land leaves under three 0.4 mm lines beside the bore");
    assert(corner >= clr - 1e-6, "bore does not clear the shank corners");
    assert(head_d > bore_d && rove > bore_d, "head or rove falls through the bore");
    assert(bit_d > 0 && (dogbone == true || dogbone == false));

    module strake(z0, y0) difference() {
        translate([-len/2, y0, z0]) cube([len, w, thick]);
        translate([0, 0, z0 - 1]) cylinder(d=bore_d, h=thick + 2);
    }
    module plank_a() strake(za, land/2 - w);      // outer, upper: its edge at +land/2 sheds onto B
    module plank_b() strake(0, -land/2);          // inner, lower
    module nail() translate([0, 0, lift]) {
        translate([-pin/2, -pin/2, -rove_t]) cube([pin, pin, grip + 0.01]);
        translate([0, 0, top]) cylinder(d=head_d - 2*draw_clr, h=head_t);
    }
    module rovep() translate([0, 0, -lift]) {
        difference() {
            translate([-rove/2 + draw_clr, -rove/2 + draw_clr, -rove_t]) cube([rove - 2*draw_clr, rove - 2*draw_clr, rove_t]);
            translate([-pin/2 - draw_clr, -pin/2 - draw_clr, -rove_t - 1]) cube([pin + 2*draw_clr, pin + 2*draw_clr, rove_t + 2]);
        }
        translate([0, 0, -rove_t - clench_t]) cylinder(d=clench_d, h=clench_t);
    }
    if (PART == "plank_a" || PART == "all") plank_a();
    if (PART == "plank_b" || PART == "all") plank_b();
    if (PART == "nail" || PART == "all") nail();
    if (PART == "rove" || PART == "all") rovep();

    v_plank = len*w*thick - PI*(bore_d/2)^2*thick;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plank_a\",\"plank_b\",\"nail\",\"rove\"],",
        "\"bear\":[[\"plank_a\",\"plank_b\"],[\"nail\",\"plank_a\"],[\"rove\",\"plank_b\"]],",
        "\"moves\":[\"nail\",\"rove\"],\"stays\":[\"plank_a\",\"plank_b\"],",
        "\"print\":{\"plank_a\":\"+z\",\"plank_b\":\"+z\"},\"bought\":[\"nail\",\"rove\"],\"clr\":", clr,
        ",\"analytic\":{\"plank_a\":", v_plank, ",\"plank_b\":", v_plank, "}}"));
    if (EMIT) echo("DERIVED", str("thick=", thick, " len=", len, " w=", w, " land=", land, " lap_gap=", clr,
        " land_mm2=", len*land - PI*(bore_d/2)^2, " bore_d=", bore_d, " shank=", pin, " shank_diag=", pin*sqrt(2),
        " corner_clr=", corner, " ligament=", lig, " grip=", grip, " head_lap=", head_lap, " rove_lap=", rove_lap,
        " stack=", 2*thick + clr, " lift=", lift, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", thick, "}"));
}
clinker_lap_rivet(EMIT=true);
