// F2-07 symmetric press insert (SPIROL 50-type) / F2-08 headed (SPIROL 51-type) — SOLID-SPEC. mm. 2026-10-19.
// A printed boss with a cold press-fit hole for a bought M3 press-in insert, and the M3 bolt it takes. HEADED picks.
// Load: bolt tension +Z through the head into the insert top (F2-07) or the flange (F2-08); the knurl carries it
// by friction into the bore wall: the interference IS the joint. Press force, pull-out, split threshold UNKNOWN.
// Numbers are web/model.js's (2026-09): insert Ø4.6 × 5.8, bore Ø3.1, flange Ø6.5 × 1; hole Ø4.0 + 1.2 relief
// (heat-set numbers, SPIROL's press-fit table did not scrape); boss Ø8 × 8, floor 4.0. No library: cylinder() only.
// MEASURED: nothing. HOLE_D is the thing this print tests: print it at 4.0 and step it (-D HOLE_D=4.2 …) until
// the insert presses in without splitting the hoop. At 4.0 the hoop strain is 15 %, likely too much for PETG.
// INSERT and BOLT are bought ENVELOPES: the insert a plain tube at HOLE_D − 2·DRAW_CLR (the real knurl, Ø4.6, is
// larger than the hole; DERIVED gives the interference), seated DRAW_CLR clear of every face; bolt ISO 4762 M3×5,
// smooth Ø3 shank in the Ø3.1 bore, 2.5 AF socket 1.3 deep (ISO t min). No threads drawn.
// Chosen here: the 20 × 20 × 3 plate (the page's plate also carries an arbor-ram wall, omitted); the M3×5 stock
// length (page: 5.5). The page's punch and hex driver are tools, not drawn.
// POSE 0 = pressed and bolted; .0-.5 bolt backs out 1 mm clear of the insert; .5-1 both lift, insert above the mouth.
// Printing: boss standing, hole up (+z), PETG; wall 2.0 = 5 lines on 0.4 (3.3 on 0.6), floor 4.0. No supports.
// Watch the hoop: a split down the boss wall at press-in means HOLE_D is too small. Press with the arbor press.
HEADED = false;     // false F2-07 symmetric (pressed flush) | true F2-08 headed (flange on the boss top)
HOLE_D = 4.0;       // mm press-fit hole, the page's default (heat-set Ø, UNVERIFIED for a cold press)
INSERT_D = 4.6;     // mm insert knurl OD, nominal (bought)
INSERT_ID = 3.1;    // mm insert bore, drawn smooth (page insert_id)
INSERT_L = 5.8;     // mm insert body length
HEAD_D = 6.5;       // mm F2-08 flange OD
HEAD_H = 1.0;       // mm F2-08 flange thickness
RELIEF = 1.2;       // mm hole depth below the seated insert
BOSS_D = 8;         // mm boss OD
BOSS_H = 8;         // mm boss height above the plate
PLATE = 20;         // mm square plate side (chosen)
PLATE_T = 3;        // mm plate thickness
BOLT_D = 3;         // mm ISO 4762 M3 shank (major Ø)
BOLT_L = 5;         // mm ISO 4762 M3 length under the head (stock: 5, 6, 8, 10)
BHEAD_D = 5.5;      // mm ISO 4762 M3 head Ø
BHEAD_H = 3;        // mm ISO 4762 M3 head height
SOCKET_AF = 2.5;    // mm ISO 4762 M3 hex socket across flats
SOCKET_T = 1.3;     // mm ISO 4762 M3 socket depth (t min)
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal / clear of a face it seats on
LIFT = 1;           // mm insert bottom above the boss top at POSE=1; bolt bottom above the insert from POSE .5
PART = "all";       // boss | insert | bolt | all | none
POSE = 0;           // 0 pressed and bolted, 1 bolt out and insert lifted above the mouth
EPS = 0.01;         // mm cut overshoot
$fn = 64;

module press_insert(headed=HEADED, hole_d=HOLE_D, insert_d=INSERT_D, insert_id=INSERT_ID, insert_l=INSERT_L,
        head_d=HEAD_D, head_h=HEAD_H, relief=RELIEF, boss_d=BOSS_D, boss_h=BOSS_H, plate=PLATE, plate_t=PLATE_T,
        bolt_d=BOLT_D, bolt_l=BOLT_L, bhead_d=BHEAD_D, bhead_h=BHEAD_H, socket_af=SOCKET_AF, socket_t=SOCKET_T,
        draw_clr=DRAW_CLR, lift=LIFT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    top = plate_t + boss_h;  depth = insert_l + relief;  floor = top - depth;
    hh = headed ? head_h : 0;
    ins_od = hole_d - 2*draw_clr;                            // envelope inside the hole
    zi0 = top - insert_l + (headed ? draw_clr : 0);          // insert bottom: flush, or flange DRAW_CLR above the boss
    zb0 = zi0 + insert_l + hh + draw_clr;                    // bolt head underside, DRAW_CLR above the insert top
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    rise = (insert_l + lift - (headed ? draw_clr : 0))*win(0.5, 1);
    zi = zi0 + rise;  zb = zb0 + (bolt_l + lift)*win(0, 0.5) + rise;
    delta = (insert_d - hole_d)/2;                           // radial interference of the real knurl
    engage = bolt_l - hh - draw_clr;                         // shank length inside the insert body
    assert(POSE >= 0 && POSE <= 1);
    assert(depth < boss_h + plate_t - 1.2, "floor under two 0.6 mm lines");
    assert((boss_d - hole_d)/2 >= 1.2, "boss wall under two 0.6 mm lines");
    assert(insert_id > bolt_d && ins_od > insert_id, "insert envelope inverted");
    assert(!headed || (head_d < boss_d && head_d > hole_d), "flange must land on the boss top");
    assert(engage < insert_l, "bolt runs past the insert into the relief");
    assert(bhead_d > insert_id && socket_t < bhead_h);

    if (PART == "boss" || PART == "all") difference() {
        union() {
            translate([-plate/2, -plate/2, 0]) cube([plate, plate, plate_t]);
            translate([0, 0, plate_t - EPS]) cylinder(d=boss_d, h=boss_h + EPS);
        }
        translate([0, 0, floor]) cylinder(d=hole_d, h=depth + EPS);
    }
    if (PART == "insert" || PART == "all") translate([0, 0, zi]) difference() {
        union() {
            cylinder(d=ins_od, h=insert_l);
            if (headed) translate([0, 0, insert_l - EPS]) cylinder(d=head_d, h=head_h + EPS);
        }
        translate([0, 0, -EPS]) cylinder(d=insert_id, h=insert_l + hh + 2*EPS);
    }
    if (PART == "bolt" || PART == "all") translate([0, 0, zb]) difference() {
        union() {
            cylinder(d=bhead_d, h=bhead_h);
            translate([0, 0, -bolt_l]) cylinder(d=bolt_d, h=bolt_l + EPS);
        }
        translate([0, 0, bhead_h - socket_t]) cylinder(d=socket_af*2/sqrt(3), h=socket_t + EPS, $fn=6);
    }

    // Analytic volumes, faceted as drawn: a regular n-gon of radius r has area n/2·r²·sin(360/n).
    A = function(r) FACETS/2*r*r*sin(360/FACETS);
    v_boss = plate*plate*plate_t + A(boss_d/2)*boss_h - A(hole_d/2)*depth;
    v_ins = (A(ins_od/2) - A(insert_id/2))*insert_l + (headed ? (A(head_d/2) - A(insert_id/2))*head_h : 0);
    // 2026-11-01: clr_why, for Gate 0 (a clr under 0.10 mm says why). The 0.05 is DRAW_CLR on bought envelopes (header).
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"boss\",\"insert\",\"bolt\"],",
        "\"bear\":[[\"boss\",\"insert\"],[\"insert\",\"bolt\"]],",
        "\"moves\":[\"insert\",\"bolt\"],\"stays\":[\"boss\"],\"print\":{\"boss\":\"+z\"},",
        "\"bought\":[\"insert\",\"bolt\"],\"clr\":", draw_clr, ",",
        "\"clr_why\":\"There is no printed fit: clr is DRAW_CLR, the bought insert and bolt envelopes drawn clear of every face they seat on, and the real knurl is larger than the hole, an interference that is the joint.\",",
        "\"analytic\":{\"boss\":", v_boss, ",\"insert\":", v_ins, "}}"));
    if (EMIT) echo("DERIVED", str("row=", headed ? "F2-08" : "F2-07", " hole_d=", hole_d, " insert_d=", insert_d,
        " interference_dia=", 2*delta, " hoop_strain_pct=", 100*delta/(hole_d/2), " loose=", delta <= 0 ? 1 : 0,
        " hole_depth=", depth, " relief=", relief, " floor=", floor, " boss_wall=", (boss_d - hole_d)/2,
        " wall_lines_04=", (boss_d - hole_d)/2/0.4, " wall_lines_06=", (boss_d - hole_d)/2/0.6,
        " flange_land=", headed ? (head_d - hole_d)/2 : 0, " envelope_d=", ins_od,
        " bolt=ISO4762 M3x", bolt_l, " engagement=", engage, " thread_gap_radial=", (insert_id - bolt_d)/2,
        " bolt_backout=", bolt_l + lift, " insert_lift=", insert_l + lift, " fit_verified=0"));
}
press_insert(EMIT=true, FACETS=$fn);
