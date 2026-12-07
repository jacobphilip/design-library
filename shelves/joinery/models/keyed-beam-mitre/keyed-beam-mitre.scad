// A6-64 keyed mitre at a beam corner: two beam ends mitred at 45 deg, an oak key let across the mitre. mm. 2026-10-20.
// Frame (web/model.js): beam A along +x, beam B along +y, outer corner at the origin, top faces at z=H; the mitre runs
// from (0,0) to (W,W). Sizes are the page's, in inches times SCALE: beams 6 x 11 1/2, 30 long, key 1 1/2 x 5 x 2 deep.
// Load: the beams pulling apart along their lengths put the key's two ends in bearing on the end walls of its two
// half-mortises; the key holds the mitre closed. The mitre faces only locate; the corner's support is not drawn.
// No library: cube/cylinder/polygon only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED: at POSE 0 the mitre
// gap, the key's sides, ends and floor are each CLR. Beam B is beam A mirrored in x=y.
// CHOSEN: SCALE 4 mm/in, not the page's 2.5: the key's mortise (1 1/2 in + 2*CLR) must take the 6.35 bit, and at
// 2.5 it is 4.15 mm wide (asserted). Beams are 120 mm long at 4. BIT_D does not scale. LIFT is the page's explode.
// CNC "1", one setup each, beam top face up: the mitre profiled through, then the half-mortise pocketed KD deep,
// its two closed-end corners dogboned; the corners at the mitre are outside corners. The key is profiled from
// KD-CLR stock. DOGBONE=false is the square, chisel-cut mortise; the key is not changed to suit.
// Print (PETG): beams as modelled (+z), soffit on the bed, mortise open upward and the mitre a vertical wall, so
// nothing overhangs; the page says on their sides, which makes the mortise wall an open-ended bridge. Key flat (+z).
// The key's end load runs within the layers. A fit coupon: the key drops in and the corner holds, not a rating.
SCALE = 4;           // mm per inch: 4 (CHOSEN, see header; page 2.5; -D SCALE=25.4 is full size, 6x12 beams)
BEAM_W = 6;          // in, beam width (page)
BEAM_D = 11.5;       // in, beam depth (page)
BEAM_L = 30;         // in, beam length from the outer corner (page)
KEY_W = 1.5;         // in, key width along the mitre (page)
KEY_L = 5;           // in, key length across the mitre (page)
KEY_D = 2;           // in, mortise depth below the top face (page)
LIFT = 30;           // in, key lift at POSE 0.5; beam B draws 2*LIFT off along +y by POSE 1 (page explode)
CLR = 0.20;          // mm per face: mitre, key sides, ends and floor, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in flat end mill); does not scale
DOGBONE = true;      // true: dogbone the mortise's closed-end corners; false: square, hand-cut
PART = "all";        // beam_a | beam_b | key | all | none
POSE = 0;            // 0 = assembled, key home; 0.5 = key lifted LIFT; 1 = beam B drawn off 2*LIFT
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module keyed_beam_mitre(scale=SCALE, beam_w=BEAM_W, beam_d=BEAM_D, beam_l=BEAM_L, key_w=KEY_W, key_l=KEY_L,
        key_d=KEY_D, lift=LIFT, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    W = beam_w*scale;  H = beam_d*scale;  L = beam_l*scale;
    kw = key_w*scale;  kl = key_l*scale;  kd = key_d*scale;  up = lift*scale;
    h = clr/2;  e = h*sqrt(2);         // each mitre face set back clr/2, square to the mitre
    kz = H - kd;                       // mortise floor
    s0 = kw/2 + clr;  t0 = kl/2 + clr; // half-mortise: half width along the mitre, end wall from the mitre line
    r = bit_d/2;  d = (r - 0.05)/sqrt(2);   // dogbone centre on the bisector, its edge 0.05 past the corner
    engage = kl/2 - h;                 // key length inside each beam
    p1 = min(2*POSE, 1);  p2 = max(2*POSE - 1, 0);
    assert(POSE >= 0 && POSE <= 1);
    assert(!dogbone || bit_d <= 2*s0, "the bit does not fit the mortise width; raise SCALE");
    assert(kd < H/2 && kl/2 + clr + r < W/sqrt(2), "the key or its dogbones leave the beam");
    assert(kd - clr >= 1.2 && kw >= 1.2, "the key is under three 0.4 mm lines");

    // Local mortise frame: u along the mitre (a), v square to it into beam A (n), origin at the mitre's midpoint.
    module mitre_frame() multmatrix([[-sqrt(.5), sqrt(.5), 0, W/2], [-sqrt(.5), -sqrt(.5), 0, W/2],
                                     [0, 0, 1, 0], [0, 0, 0, 1]]) children();
    module beam_a() difference() {
        linear_extrude(H) polygon([[e, 0], [L, 0], [L, W], [W + e, W]]);
        mitre_frame() {
            translate([-s0, -1, kz]) cube([2*s0, t0 + 1, kd + EPS]);
            if (dogbone) for (sx = [-1, 1]) translate([sx*(s0 - d), t0 - d, kz]) cylinder(r=r, h=kd + EPS);
        }
    }
    module beam_b() translate([0, 2*up*p2, 0]) mirror([1, -1, 0]) beam_a();
    module key() translate([0, 0, up*p1]) mitre_frame()
        translate([-kw/2, -kl/2, kz + clr]) cube([kw, kl, kd - clr]);

    if (PART == "beam_a" || PART == "all") beam_a();
    if (PART == "beam_b" || PART == "all") beam_b();
    if (PART == "key" || PART == "all") key();

    // Analytic volumes: the mitred blank less its half-mortise; each dogbone taken as r^2*(pi/2 - 1) of area,
    // an overestimate here (the two arcs overlap past the end wall), well under 1 % of a beam.
    n_dog = dogbone ? 2 : 0;
    v_beam = (W*(L - e) - W*W/2)*H - (2*s0*(t0 - h) + n_dog*r*r*(PI/2 - 1))*kd;
    v_key = kw*kl*(kd - clr);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"beam_a\",\"beam_b\",\"key\"],",
        "\"bear\":[[\"beam_a\",\"beam_b\"],[\"key\",\"beam_a\"],[\"key\",\"beam_b\"]],",
        "\"moves\":[\"key\",\"beam_b\"],\"stays\":[\"beam_a\"],",
        "\"print\":{\"beam_a\":\"+z\",\"beam_b\":\"+z\",\"key\":\"+z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"beam_a\":", v_beam, ",\"beam_b\":", v_beam, ",\"key\":", v_key, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", scale, " beam=", W, "x", H, "x", L, " key=", kw, "x", kl, "x", kd - clr,
        " mortise=", 2*s0, " wide, ", t0 - h, " long each side, ", kd, " deep",
        " engagement_each=", engage, " end_clr=", clr, " mitre_gap=", clr, " mitre_len=", W*sqrt(2),
        " dogbones_per_beam=", n_dog, " key_lift=", up*p1, " of ", up, " beam_b_draw=", 2*up*p2, " of ", 2*up,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", H, "}"));
}
keyed_beam_mitre(EMIT=true);
