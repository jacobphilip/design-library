// A1-15 double-cover (fish-plate) splice, two beams butted, four through-bolts. mm. 2026-10-20.
// Frame: beams along x, butt at x=0, plates above (+z) and below, bolts vertical. Load: tension ±x in a beam
// bears its bore walls on two bolt shanks, the shanks bear on both plates' bores, and the other two bolts
// hand it back to the other beam. Compression closes the 2*CLR butt gap. Clamp is head on the top plate,
// nut under the bottom plate. No library: cube()/cylinder() only (BOSL2 nut_info gave the ISO 4032 M4 nut).
// From web/model.js (2026-09-17): beams 40 x 20 x 20, butt gap 2*CLR, plates 64 x 20 x 4 CLR off the beams,
// bolts at x = ±12, ±24, bores Ø4 + 2*CLR. Every length is a proportion of STOCK; the M4 hardware does not scale.
// CHOSEN, not on the page: ISO 4017 M4 hex-head bolt (s 7, k 2.8), ISO 4032 M4 nut (s 7, m 3.2), and the
// shortest stock length leaving two pitches past the nut (M4 x 35 at STOCK 20). Threads are not drawn; the
// head and nut seat DRAW_CLR off the plates.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE 0 bolted; POSE 1 bolts out +z, nuts off -z OPEN.
// CNC "1": each beam and plate is cut from one face: outside profile, holes drilled through (drill press per
// INDEX; the 6.35 bit cannot cut a 4.4 hole). No pocket or inside corner, so DOGBONE cuts nothing.
// Print (PETG): all four parts as modelled (+z), bores vertical, no bridge or overhang. Layers lie across
// the bolts, so the bores bear on every layer; a coupon of the fit and load path, not a strength test.
STOCK = 20;           // mm square beam section; coupon (-D STOCK=88.9 is a 4x4, then buy larger bolts)
LEN = 2*STOCK;        // mm each beam's length along x (page 40 at STOCK 20)
PLATE_L = 3.2*STOCK;  // mm cover plate length along x (page 64)
PLATE_T = 0.2*STOCK;  // mm cover plate thickness (page 4)
INNER = 0.6*STOCK;    // mm inner bolt line from the butt (page 12)
OUTER = 1.2*STOCK;    // mm outer bolt line from the butt (page 24)
CLR = 0.20;           // mm per face: bore radial, plate-to-beam gap; the butt gap is 2*CLR, UNVERIFIED
BOLT_D = 4;           // mm M4 shank, bought, does not scale
HEAD_S = 7;           // mm ISO 4017 M4 head across flats
HEAD_K = 2.8;         // mm ISO 4017 M4 head height
NUT_S = 7;            // mm ISO 4032 M4 nut across flats (BOSL2 nut_info)
NUT_M = 3.2;          // mm ISO 4032 M4 nut height (BOSL2 nut_info)
PITCH = 0.7;          // mm M4 coarse pitch
DRAW_CLR = 0.05;      // mm a bought envelope is drawn under nominal where it seats on a printed face
OPEN = 42;            // mm hardware withdrawal at POSE 1 (the page's slider maximum)
BIT_D = 6.35;         // mm router bit; outside profiles only
DOGBONE = true;       // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";         // beam_a | beam_b | plate_top | plate_bottom | bolt_1..4 | nut_1..4 | all | none
POSE = 0;             // 0 = bolted; 1 = bolts withdrawn +z OPEN, nuts -z OPEN
FN = 48;              // facets on a bore

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module fish_plate_splice(stock=STOCK, len=LEN, plate_l=PLATE_L, plate_t=PLATE_T, inner=INNER, outer=OUTER,
        clr=CLR, bolt_d=BOLT_D, head_s=HEAD_S, head_k=HEAD_K, nut_s=NUT_S, nut_m=NUT_M, pitch=PITCH,
        draw_clr=DRAW_CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;
    bore = bolt_d + 2*clr;                       // drilled through beam and plates
    xs = [-outer, -inner, inner, outer];         // bolt lines; the first two in beam A
    z_bot = -clr - plate_t;                      // bottom plate's underside
    z_top = h + clr;                             // top plate's underside
    z_head = z_top + plate_t + draw_clr;         // head's bearing face
    z_nut = z_bot - draw_clr;                    // nut's bearing (top) face
    grip = z_head - z_nut;
    bolt_l = [for (l = [20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 120]) if (l >= grip + nut_m + 2*pitch) l][0];
    tail = bolt_l - grip - nut_m;                // thread past the nut
    edge = min(w/2 - bore/2, plate_l/2 - outer - bore/2);
    end = inner - clr - bore/2;                  // beam wood between the butt and the inner bore
    spacing = outer - inner - bore;              // wood between the two bores of one beam
    beam_tail = len - outer - bore/2;            // wood beyond the outer bore
    lift = open*POSE;
    names = ["beam_a", "beam_b", "plate_top", "plate_bottom", "bolt_1", "bolt_2", "bolt_3", "bolt_4",
             "nut_1", "nut_2", "nut_3", "nut_4"];
    assert(POSE >= 0 && POSE <= 1);
    assert(min(edge, end, spacing, beam_tail) >= 2, "a ligament around a bore is under 2 mm");
    assert(plate_l/2 > outer + bore/2 && len > outer + bore/2, "a bolt line falls off a plate or a beam");
    assert(head_s/cos(30) < w && nut_s/cos(30) < w, "head or nut wider than the plate");
    assert(outer - inner > head_s/cos(30), "neighbouring heads clash");
    assert(head_s > bore && nut_s > bore, "head or nut falls through the bore");
    assert(bit_d > 0 && (dogbone == true || dogbone == false));

    module drilled(x0, x1, holes, z0, t) difference() {
        translate([x0, -w/2, z0]) cube([x1 - x0, w, t]);
        for (x = holes) translate([x, 0, z0 - 1]) cylinder(d=bore, h=t + 2, $fn=fn);
    }
    module bolt(x) translate([x, 0, lift]) {
        translate([0, 0, z_head - bolt_l]) cylinder(d=bolt_d, h=bolt_l + head_k/2, $fn=fn);
        translate([0, 0, z_head]) cylinder(d=head_s/cos(30), h=head_k, $fn=6);
    }
    module nut(x) translate([x, 0, -lift]) difference() {
        translate([0, 0, z_nut - nut_m]) cylinder(d=nut_s/cos(30), h=nut_m, $fn=6);
        translate([0, 0, z_nut - nut_m - 1]) cylinder(d=bolt_d + 2*draw_clr, h=nut_m + 2, $fn=fn);
    }
    if (PART == "beam_a" || PART == "all") drilled(-len, -clr, [xs[0], xs[1]], 0, h);
    if (PART == "beam_b" || PART == "all") drilled(clr, len, [xs[2], xs[3]], 0, h);
    if (PART == "plate_top" || PART == "all") drilled(-plate_l/2, plate_l/2, xs, z_top, plate_t);
    if (PART == "plate_bottom" || PART == "all") drilled(-plate_l/2, plate_l/2, xs, z_bot, plate_t);
    for (i = [0:3]) {
        if (PART == names[4 + i] || PART == "all") bolt(xs[i]);
        if (PART == names[8 + i] || PART == "all") nut(xs[i]);
    }

    hole = fn/2*(bore/2)^2*sin(360/fn);          // area of the faceted bore
    v_beam = (len - clr)*w*h - 2*hole*h;
    v_plate = plate_l*w*plate_t - 4*hole*plate_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"beam_a\",\"beam_b\",\"plate_top\",\"plate_bottom\",",
        "\"bolt_1\",\"bolt_2\",\"bolt_3\",\"bolt_4\",\"nut_1\",\"nut_2\",\"nut_3\",\"nut_4\"],",
        "\"bear\":[[\"beam_a\",\"plate_top\"],[\"beam_a\",\"plate_bottom\"],[\"beam_b\",\"plate_top\"],",
        "[\"beam_b\",\"plate_bottom\"],[\"bolt_1\",\"beam_a\"],[\"bolt_2\",\"beam_a\"],[\"bolt_3\",\"beam_b\"],",
        "[\"bolt_4\",\"beam_b\"],[\"bolt_1\",\"plate_top\"],[\"bolt_2\",\"plate_top\"],[\"bolt_3\",\"plate_top\"],",
        "[\"bolt_4\",\"plate_top\"],[\"nut_1\",\"plate_bottom\"],[\"nut_2\",\"plate_bottom\"],",
        "[\"nut_3\",\"plate_bottom\"],[\"nut_4\",\"plate_bottom\"]],",
        "\"moves\":[\"bolt_1\",\"bolt_2\",\"bolt_3\",\"bolt_4\",\"nut_1\",\"nut_2\",\"nut_3\",\"nut_4\"],",
        "\"stays\":[\"beam_a\",\"beam_b\",\"plate_top\",\"plate_bottom\"],",
        "\"print\":{\"beam_a\":\"+z\",\"beam_b\":\"+z\",\"plate_top\":\"+z\",\"plate_bottom\":\"+z\"},",
        "\"bought\":[\"bolt_1\",\"bolt_2\",\"bolt_3\",\"bolt_4\",\"nut_1\",\"nut_2\",\"nut_3\",\"nut_4\"],",
        "\"clr\":", clr, ",\"analytic\":{\"beam_a\":", v_beam, ",\"beam_b\":", v_beam,
        ",\"plate_top\":", v_plate, ",\"plate_bottom\":", v_plate, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " assembled_len=", 2*len, " plate=", plate_l, "x", w,
        "x", plate_t, " bolt_x=", xs, " bore=", bore, " butt_gap=", 2*clr, " plate_gap=", clr,
        " stack=", 2*plate_t + 2*clr + h, " grip=", grip, " bolt=ISO 4017 M", bolt_d, "x", bolt_l,
        " nut=ISO 4032 M", bolt_d, " thread_past_nut=", tail, " plate_edge_ligament=", edge,
        " butt_ligament=", end, " bore_spacing=", spacing, " beam_tail=", beam_tail,
        " plate_bearing_one_beam_mm2=", 2*2*bolt_d*plate_t, " beam_bearing_mm2=", 2*bolt_d*h,
        " lift=", lift, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
fish_plate_splice(EMIT=true);
