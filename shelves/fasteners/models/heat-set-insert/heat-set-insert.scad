// F2-01..05 heat-set insert in a printed boss — SOLID-SPEC. mm. 2026-10-18.
// DELIVERABLE: `use` this file. heat_set_insert_hole(size) is the cutter (mouth at z=0, going -z) for any part;
// heat_set_insert_boss(size=…) is the round boss on its own floor. joinery A5-15 (heat-set-insert-boss) takes its
// hole from here. Load: the bolt pulls +Z through the insert into the plastic re-solidified in the knurl valleys;
// the boss rim around the hole carries it, the floor only closes the relief. No library: cylinder() only.
// TABLE (length / OD / hole Ø) is the page's, from research/libraries-2026-09-24.md §B: NopSCADlib's NUMBERS
// (never its GPLv3 code), cross-checked Ruthex / CNC Kitchen. Hole depth = length + RELIEF (page default 1.5).
// INSERT is a bought ENVELOPE: a plain tube at hole Ø − 2·DRAW_CLR, bore at the page's 0.84·M. The real knurl is
// larger than the hole (OD > hole Ø) and melts in, so the gate checks the envelope, not the melt; the melt
// volumes in DERIVED are the page's model (60 % of the knurl band is valley), not a measurement.
// MEASURED: nothing. Insert numbers are the research table's; no insert has been set in a printed boss here.
// POSE 0 = seated flush with the boss top; POSE 1 = standing clear above the mouth, before the iron presses it.
// Departure from the page: the page sections the boss on a plate beside an enclosure wall and animates the iron
// and the bolt; this solid is the boss and the insert only. One knurl (the envelope), so F2-01..05 share it;
// the headed (F2-04) and tapered (F2-05) seats are not drawn.
// Printing: boss standing, hole up (+z); rim and floor 2.4 = 6 lines on 0.4, 4 on 0.6. No supports.
SIZE = "M3";        // M2 | M2.5 | M3 | M4 | M5
RELIEF = 1.5;       // mm hole depth below the seated insert, for the displaced plastic
RIM = 2.4;          // mm boss wall outside the insert OD (page: R = OD/2 + rim)
FLOOR = 2.4;        // mm solid floor under the relief
DRAW_CLR = 0.05;    // mm radial: the bought envelope drawn under the hole, so faces do not coincide
LIFT = 1;           // mm insert bottom above the boss top at POSE=1
PART = "all";       // boss | insert | all | none
POSE = 0;           // 0 seated flush, 1 standing above the mouth
EPS = 0.01;         // mm cut overshoot
$fn = 64;

// [size, M, length, OD, hole Ø] — research/libraries-2026-09-24.md §B (the page's size choice)
HSI_TABLE = [
    ["M2",   2,   4.0, 3.6, 3.2],
    ["M2.5", 2.5, 5.8, 4.6, 4.0],
    ["M3",   3,   5.7, 4.6, 4.0],
    ["M4",   4,   8.1, 6.3, 5.6],
    ["M5",   5,   9.5, 7.1, 6.4],
];
function hsi_row(size) = let(r = [for (x = HSI_TABLE) if (x[0] == size) x])
    assert(len(r) == 1, str("heat-set insert: no row for ", size, " (M2, M2.5, M3, M4, M5)")) r[0];
function hsi_length(size) = hsi_row(size)[2];
function hsi_od(size) = hsi_row(size)[3];
function hsi_hole(size) = hsi_row(size)[4];

// The cutter: Ø hole, depth length + relief, mouth at z=0, extending EPS above for a clean cut.
module heat_set_insert_hole(size=SIZE, relief=RELIEF) {
    d = hsi_length(size) + relief;
    translate([0, 0, -d]) cylinder(d=hsi_hole(size), h=d + EPS);
}

module heat_set_insert_boss(size=SIZE, relief=RELIEF, rim=RIM, floor=FLOOR, draw_clr=DRAW_CLR, lift=LIFT,
                            PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    row = hsi_row(size);  m = row[1];  L = row[2];  od = row[3];  hole = row[4];
    depth = L + relief;  H = floor + depth;  R = od/2 + rim;
    ins_od = hole - 2*draw_clr;  ins_id = 0.84*m;            // page: ri = 0.42·M
    travel = L + lift;  zb = H - L + travel*POSE;            // insert bottom
    assert(POSE >= 0 && POSE <= 1);
    assert(rim >= 1.2 && floor >= 1.2, "rim or floor under two 0.6 mm lines");
    assert(relief >= 0 && draw_clr > 0 && draw_clr < 0.2);

    if (PART == "boss" || PART == "all") difference() {
        cylinder(r=R, h=H);
        translate([0, 0, H]) heat_set_insert_hole(size, relief);
    }
    if (PART == "insert" || PART == "all") translate([0, 0, zb]) difference() {
        cylinder(d=ins_od, h=L);
        translate([0, 0, -EPS]) cylinder(d=ins_id, h=L + 2*EPS);
    }

    // The page's melt model (heat-set-insert/web/model.js derive()): the band between hole and insert OD is
    // pushed down over the knurled length (L − 0.8 pilot); 60 % of a 0.35-deep knurl band takes it, the rest
    // plugs the relief. Not measured.
    trav = L - 0.8;  kd = 0.35;  ro = od/2;  rh = hole/2;
    vd = PI*(ro*ro - rh*rh)*trav;  vv = 0.6*PI*(ro*ro - (ro - kd)*(ro - kd))*trav;
    plug = max(0, vd - vv)/(PI*rh*rh);
    // Analytic volumes, faceted exactly as drawn: a regular n-gon of radius r has area n/2·r²·sin(360/n).
    A = function(r) FACETS/2*r*r*sin(360/FACETS);
    v_boss = A(R)*H - A(hole/2)*depth;
    v_ins = (A(ins_od/2) - A(ins_id/2))*L;
    // 2026-11-01: clr_why, for Gate 0 (a clr under 0.10 mm says why). The 0.05 is DRAW_CLR on a bought envelope (header).
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"boss\",\"insert\"],\"bear\":[[\"boss\",\"insert\"]],",
        "\"moves\":[\"insert\"],\"stays\":[\"boss\"],\"print\":{\"boss\":\"+z\"},\"bought\":[\"insert\"],",
        "\"clr\":", draw_clr, ",\"clr_why\":\"There is no printed fit: clr is DRAW_CLR, the bought insert envelope drawn radially under the hole so faces do not coincide, and the real knurl is larger than the hole and melts in.\",",
        "\"analytic\":{\"boss\":", v_boss, ",\"insert\":", v_ins, "}}"));
    if (EMIT) echo("DERIVED", str("size=", size, " insert_length=", L, " insert_od=", od, " hole_d=", hole,
        " hole_depth=", depth, " relief=", relief, " boss_d=", 2*R, " boss_h=", H,
        " rim_lines_04=", rim/0.4, " rim_lines_06=", rim/0.6, " floor_lines_04=", floor/0.4, " floor_lines_06=", floor/0.6,
        " displaced_mm3=", vd, " into_knurl_mm3=", vv, " relief_plug_needed=", plug, " relief_ok=", relief >= plug ? 1 : 0,
        " envelope_d=", ins_od, " fit_verified=0"));
}
heat_set_insert_boss(EMIT=true, FACETS=$fn);
