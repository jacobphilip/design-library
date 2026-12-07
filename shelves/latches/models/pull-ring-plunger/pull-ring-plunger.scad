// L4-21 pull-ring indexing plunger (Elesa+Ganter vocabulary), spring return, NO park. mm. 2026-10-20, rev 2026-10-21.
// Four printed parts: housing (flange, stepped bore), index pin (shoulder), pull ring (hub, loop), keeper plate; bought:
// a compression spring, an M3 heat-set insert in the pin's top (5.7 long, OD 4.6, in a 4.0 hole, F2-01's table) and an
// ISO 4762 M3x8 screw down through the hub's web into it. Load: the plate pushed +X; its hole wall bears on the pin tip,
// the pin carries it in shear to the shoulder in the well and to the cap bore. Pull the ring +Z: the web lifts the screw
// head, the insert lifts the pin, the tip leaves the hole. At rest the spring drives the pin down and the hub stops on the cap.
// CHANGED 2026-10-21 (Jacob: bought threads): the pin's printed M6x1 top in a printed nut failed Gate 7 thin 8.0 %; now the
// pin's top sits in a socket in the hub, clamped to its floor by the screw. Dimensions are web/model.js's P (2026-09).
// DEPARTURES: no nose step (a shoulder between a step and a fixed cap can't be assembled); the hub's stop on the cap is the
// down stop. CHOSEN: SH_Z, SEAT_H, HUB_R, HUB_H, SOCK, WEB, RING_T, a square plate, the 45 deg shoulder underside, the
// teardrop eye; the page's 1.3 mm torus ring is a 4 mm flat loop. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED;
// the spring's rate and force are unknown: buy ~9.2 OD, >6.4 ID, free length >18.6, solid <6.6. Bought envelopes are
// DRAW_CLR under nominal on diameters and seated faces. Print (PETG), all +z: housing on its flange (bore steps are 0.6 and
// 1.6 ledges); pin on its tip, insert hole up (brim it); ring on its hub; plate flat. Assemble: insert into the pin; spring
// then pin up the bore; ring on; the screw down through the eye into the hub, turned with a 2.5 ball-end key.
// POSE 0 engaged (hub CLR off the cap), 1 pulled TRAVEL; let go and the spring returns it: it never parks.
BODY_R = 9;        // mm housing body radius
FLANGE_R = 14;     // mm flange radius
FLANGE_T = 3.2;    // mm flange thickness
CAP_Z = 24;        // mm cap underside above the flange bottom (page noseH + wellH)
CAP_T = 3.2;       // mm cap thickness
SEAT_H = 4;        // mm spring counterbore depth under the cap (CHOSEN)
PIN_R = 3;         // mm pin radius
STICK = 8;         // mm pin stick-out below the housing at rest
SH_R = 5.2;        // mm shoulder radius
SH_T = 2.4;        // mm shoulder cylinder height
SH_Z = 3;          // mm shoulder cylinder bottom above the flange bottom at rest (CHOSEN)
SPRING_R = 4.6;    // mm spring envelope outside radius (bought)
PLATE_T = 4;       // mm keeper plate thickness
PLATE_W = 22;      // mm keeper plate side (square, CHOSEN shape)
PLATE_GAP = 3;     // mm plate top below the flange bottom
TRAVEL = 12;       // mm pull at POSE 1
RING_RO = 7;       // mm pull ring outside radius
RING_RI = 4.4;     // mm pull ring eye radius
RING_T = 4;        // mm pull ring thickness in y (CHOSEN)
HUB_R = 5.6;       // mm ring hub radius (CHOSEN)
HUB_H = 11;        // mm ring hub height (CHOSEN)
SOCK = 3;          // mm socket in the hub's bottom that the pin's top seats in (CHOSEN)
WEB = 2;           // mm hub web the screw clamps, socket floor to counterbore floor (CHOSEN)
SCREW_D = 3;       // mm ISO 4762 M3 nominal diameter
HEAD_D = 5.5;      // mm ISO 4762 M3 head diameter dk
HEAD_K = 3;        // mm ISO 4762 M3 head height k
SCREW_HOLE = 3.4;  // mm ISO 273 normal clearance hole, M3
CBORE_D = 6.5;     // mm counterbore for the M3 head (room for a ball-end key)
INS_L = 5.7;       // mm M3 heat-set insert length (F2-01's table)
INS_HOLE = 4.0;    // mm its hole diameter (F2-01's table; the knurl, OD 4.6, melts in)
RELIEF = 1.5;      // mm insert hole depth past the insert, for displaced plastic (F2-01's default)
CLICK_LEAD = 1.5;  // mm tip depth into the plate hole that the page calls the click
CLR = 0.20;        // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;   // mm a bought envelope is drawn under nominal on each seated face; also the clamped pin/hub face
FACETS = 64;       // facets per circle
EPS = 0.01;        // mm cut overshoot
PART = "all";      // housing | pin | ring | plate | spring | screw | insert | all | none
POSE = 0;          // 0 engaged; 1 pulled TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module pull_ring_plunger(body_r=BODY_R, flange_r=FLANGE_R, flange_t=FLANGE_T, cap_z=CAP_Z, cap_t=CAP_T,
        seat_h=SEAT_H, pin_r=PIN_R, stick=STICK, sh_r=SH_R, sh_t=SH_T, sh_z=SH_Z, spring_r=SPRING_R,
        plate_t=PLATE_T, plate_w=PLATE_W, plate_gap=PLATE_GAP, travel=TRAVEL, ring_ro=RING_RO, ring_ri=RING_RI,
        ring_t=RING_T, hub_r=HUB_R, hub_h=HUB_H, sock=SOCK, web=WEB, screw_d=SCREW_D, head_d=HEAD_D, head_k=HEAD_K,
        screw_hole=SCREW_HOLE, cbore_d=CBORE_D, ins_l=INS_L, ins_hole=INS_HOLE, relief=RELIEF, click_lead=CLICK_LEAD,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);  dc = draw_clr;
    clamp = function(x) max(0, min(1, x));
    pull = travel * clamp(POSE);
    well_r = sh_r + c;  seat_r = spring_r + c;  bore_r = pin_r + c;
    top = cap_z + cap_t;                                   // housing top
    seat_z = cap_z - seat_h;                               // well/counterbore step
    z_hb = top + c;                                        // hub bottom at rest
    hub_top = z_hb + hub_h;
    zc = hub_top + ring_ro * cos(45) - 0.05;               // loop centre: it leaves the hub at 45 deg or steeper
    eye_top = ring_ro - 2;                                 // eye's flat top, 2 mm band above it
    z_pt = z_hb + sock - dc;                               // pin top, DRAW_CLR under the socket floor (clamped face)
    z_cb = z_hb + sock + web;                              // counterbore floor
    z_hd = z_cb + dc;                                      // screw head underside
    z_it = z_pt - dc;                                      // insert top, DRAW_CLR under the pin top
    z_ib = z_it - ins_l;                                   // insert bottom
    hole_floor = z_pt - ins_l - relief;                    // insert hole floor in the pin
    screw_l = [for (l = [4, 5, 6, 8, 10, 12, 16, 20]) if (l >= z_hd - z_ib) l][0];   // ISO 4762 stock lengths
    z_tip = z_hd - screw_l;
    ins_id = 0.84 * screw_d;                               // insert bore envelope (F2-01's)
    room = zc + eye_top - z_cb;                            // height from the counterbore floor to the eye's top
    sh_top = sh_z + sh_t;
    plate_top = -plate_gap;  plate_bot = plate_top - plate_t;
    z_pin_tip = -stick + pull;
    engaged = max(0, min(top + pull, plate_top) - max(z_pin_tip, plate_bot));
    overlap_at = clamp((stick - plate_gap) / travel);
    click_at = clamp((stick - plate_gap - click_lead) / travel);
    spring_rest = cap_z - sh_top;
    spring_now = spring_rest - pull;
    assert(POSE >= 0 && POSE <= 1);
    assert(sh_top + travel < seat_z, "pulled shoulder hits the counterbore step");
    assert(stick - plate_gap - travel < 0, "TRAVEL does not lift the tip clear of the plate");
    assert(stick > plate_gap + click_lead, "pin never enters the plate hole: false click");
    assert(sqrt(hub_r * hub_r - ring_t * ring_t / 4) >= ring_ro * cos(45), "loop overhangs the hub flatter than 45 deg");
    assert(sh_z - (sh_r - pin_r) > 0, "shoulder chamfer below the housing");
    assert(spring_now - 2 * draw_clr > 1.2, "no spring left at full pull");
    assert(z_tip >= hole_floor + c, "screw tip reaches the insert hole's floor");
    assert(room >= screw_l + head_k + 1, "no room in the eye to drop the screw into its counterbore");
    assert((pin_r * 2 - ins_hole) / 2 >= 0.8, "pin wall round the insert under two 0.4 lines");
    assert(z_hd + head_k < hub_top, "screw head stands above the hub");

    module housing() difference() {
        union() {
            cylinder(r=flange_r, h=flange_t);
            cylinder(r=body_r, h=top);
        }
        translate([0, 0, -EPS]) cylinder(r=well_r, h=seat_z + 2 * EPS);
        translate([0, 0, seat_z]) cylinder(r=seat_r, h=seat_h + EPS);
        translate([0, 0, cap_z]) cylinder(r=bore_r, h=cap_t + EPS);
    }
    module pin() translate([0, 0, pull]) difference() {
        union() {
            translate([0, 0, -stick]) cylinder(r=pin_r, h=z_pt + stick);
            translate([0, 0, sh_z - (sh_r - pin_r)]) cylinder(r1=pin_r, r2=sh_r, h=sh_r - pin_r);   // 45 deg underside
            translate([0, 0, sh_z]) cylinder(r=sh_r, h=sh_t);
        }
        translate([0, 0, hole_floor]) cylinder(d=ins_hole, h=z_pt - hole_floor + EPS, $fn=32);
    }
    module insert() translate([0, 0, pull + z_ib]) difference() {
        cylinder(d=ins_hole - 2 * dc, h=ins_l, $fn=32);
        translate([0, 0, -EPS]) cylinder(d=ins_id, h=ins_l + 2 * EPS, $fn=32);
    }
    // Screw envelope: shank at the insert's bore - 2 DRAW_CLR up to the insert's top, M3 - 2 DRAW_CLR above it.
    module screw() translate([0, 0, pull]) union() {
        translate([0, 0, z_tip]) cylinder(d=ins_id - 2 * dc, h=z_it + 0.5 - z_tip, $fn=32);
        translate([0, 0, z_it + dc]) cylinder(d=screw_d - 2 * dc, h=z_hd + 0.5 - z_it - dc, $fn=32);
        translate([0, 0, z_hd]) cylinder(d=head_d - 2 * dc, h=head_k - dc, $fn=32);
    }
    module ring() translate([0, 0, pull]) difference() {
        union() {
            translate([0, 0, z_hb]) cylinder(r=hub_r, h=hub_h);
            translate([0, ring_t / 2, zc]) rotate([90, 0, 0]) linear_extrude(ring_t) difference() {
                circle(r=ring_ro);
                intersection() {
                    hull() { circle(r=ring_ri); rotate(45) square(ring_ri); }
                    translate([-ring_ro, -ring_ro]) square([2 * ring_ro, ring_ro + eye_top]);
                }
            }
        }
        translate([0, 0, z_hb - EPS]) cylinder(r=bore_r, h=sock + EPS);                     // the pin's socket
        translate([0, 0, z_hb + sock - EPS]) cylinder(d=screw_hole, h=web + 2 * EPS, $fn=32);
        translate([0, 0, z_cb]) cylinder(d=cbore_d, h=zc - z_cb, $fn=32);                   // opens into the eye
    }
    module plate() difference() {
        translate([-plate_w / 2, -plate_w / 2, plate_bot]) cube([plate_w, plate_w, plate_t]);
        translate([0, 0, plate_bot - EPS]) cylinder(r=bore_r, h=plate_t + 2 * EPS);
    }
    module spring() translate([0, 0, sh_top + pull + draw_clr]) difference() {
        cylinder(r=spring_r - draw_clr, h=spring_now - 2 * draw_clr);
        translate([0, 0, -EPS]) cylinder(r=bore_r, h=spring_now - 2 * draw_clr + 2 * EPS);
    }

    if (PART == "housing" || PART == "all") housing();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "ring" || PART == "all") ring();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "spring" || PART == "all") spring();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "insert" || PART == "all") insert();

    // Analytic volumes by hand, true circles (FACETS=64 loses about 0.16 %).
    v_housing = PI * (flange_r * flange_r * flange_t + body_r * body_r * (top - flange_t))
        - PI * (well_r * well_r * seat_z + seat_r * seat_r * seat_h + bore_r * bore_r * cap_t);
    v_plate = plate_w * plate_w * plate_t - PI * bore_r * bore_r * plate_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"pin\",\"ring\",\"plate\",\"spring\",\"screw\",\"insert\"],",
        "\"bear\":[[\"pin\",\"housing\"],[\"pin\",\"plate\"],[\"ring\",\"housing\"],[\"ring\",\"pin\"],",
        "[\"spring\",\"housing\"],[\"spring\",\"pin\"],[\"screw\",\"ring\"],[\"screw\",\"insert\"],[\"insert\",\"pin\"]],",
        "\"moves\":[\"pin\",\"ring\",\"spring\",\"screw\",\"insert\"],\"stays\":[\"housing\",\"plate\"],",
        "\"print\":{\"housing\":\"+z\",\"pin\":\"+z\",\"ring\":\"+z\",\"plate\":\"+z\"},",
        "\"bought\":[\"spring\",\"screw\",\"insert\"],",
        "\"clr\":", c, ",\"analytic\":{\"housing\":", v_housing, ",\"plate\":", v_plate, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " pull=", pull, " travel=", travel,
        " engaged=", engaged, " tip_gap=", z_pin_tip - plate_top, " overlap_at=", overlap_at, " click_at=", click_at,
        " false_click=", click_at > overlap_at ? 1 : 0, " parked=0 hub_cap_gap=", c,
        " spring_len_rest=", spring_rest, " spring_len_now=", spring_now, " spring_len_pulled=", spring_rest - travel,
        " shoulder_step_gap_pulled=", seat_z - sh_top - travel, " screw=ISO4762 M", screw_d, "x", screw_l,
        " insert=M", screw_d, " heat-set ", ins_l, " long hole ", ins_hole, " thread_engaged=", ins_l,
        " tip_past_insert=", z_ib - z_tip, " tip_above_hole_floor=", z_tip - hole_floor,
        " pin_wall_at_insert=", (2 * pin_r - ins_hole) / 2, " socket=", sock, " web=", web,
        " eye_room=", room, " screw_total=", screw_l + head_k,
        " bore=", 2 * bore_r, " well=", 2 * well_r, " fit_verified=0 force=unknown"));
}
pull_ring_plunger(EMIT=true);
