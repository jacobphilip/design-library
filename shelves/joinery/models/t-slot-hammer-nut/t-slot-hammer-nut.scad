// A5-13 T-slot + hammer nut (20-series analogue): a printed T-rail stub and a drop-in quarter-turn nut holding a
// real ISO 4032 M5 nut, clamped by an ISO 4762 M5 bolt. mm. 2026-10-20.
// Load: bolt tension. The head bears on a washer on the rail top; the hex nut bears up on its pocket ceiling,
// and the turn nut's top bears up on the slot lips' undersides (CLR below them at rest, before the bolt draws it up).
// Quarter turn: two diagonal corners are rounded to radius NUT_L/2, so the nut turns clockwise (seen from +z,
// the bolt's tightening sense) inside a channel NUT_L + 2*CLR wide and stops square across the slot at 90 deg.
// Wraps BOSL2: nut_info()/screw_info() for ISO sizes, nut_trap_inline() for the pocket, screw_hole() (ISO 273, 5.5).
// Departures from web/model.js (its 12 x 9.6 x 4 nut cannot hold a 4.7 mm nut 9.24 across corners): NUT_W, NUT_L,
// NUT_ROOF, STOCK and the rail's depth are CHOSEN here; the rail is a one-slot track, not a square extrusion.
// CHOSEN, not in the grade: an ISO 7093-1 M5 large washer (OD 15) under the head, because the drop-in mouth must pass
// a nut that holds an M5 nut, and every M5 head is narrower than that mouth. The bolt is the shortest ISO stock length.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; nut, bolt and washer are bought envelopes, no threads drawn.
// POSE 0: locked across the slot, bolt tight. 0-.5 nut turns back 90 deg with the bolt in; .5-1 all lifts out.
// Print (PETG): rail on its end (+y), the section's walls all vertical; turn nut upside down (-z), its lip-bearing
// top on the bed and the pocket open upward, so nothing bridges. Watch the 1.8 mm pocket walls and lip-root peel.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M5";         // ISO thread, from BOSL2's tables (ISO 4032 nut AF 8 x 4.7, ISO 4762 head 8.5 x 5)
CLR = 0.20;          // mm clearance per face: mouth, channel, roof gap, floor gap; UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
NUT_W = 12;          // mm turn nut width, the side that drops through the mouth (chosen)
NUT_L = 20;          // mm turn nut length, the side that catches under the lips (chosen)
NUT_ROOF = 2.5;      // mm turn nut above its hex pocket (chosen)
EXTRA = 0.5;         // mm pocket below the hex nut's bottom face, room for the bolt tip
STOCK = 28;          // mm rail width (x)
RAIL_L = 60;         // mm rail stub length along the slot (y), web/model.js
ROOF = 3;            // mm slot lip thickness, web/model.js
FLOOR = 3;           // mm rail floor under the channel
WASHER_D = 15;       // mm ISO 7093-1 M5 washer outside diameter
WASHER_ID = 5.3;     // mm ISO 7093-1 M5 washer bore
WASHER_H = 1.2;      // mm ISO 7093-1 M5 washer thickness
LIFT_MARGIN = 2;     // mm the nut clears the rail top by at POSE 1
PART = "all";        // rail | turn_nut | hex_nut | bolt | washer | all | none
POSE = 0;            // 0 locked; .5 turned back to the slot; 1 lifted out
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module t_slot_hammer_nut(size=SIZE, clr=CLR, draw_clr=DRAW_CLR, nut_w=NUT_W, nut_l=NUT_L, nut_roof=NUT_ROOF,
        extra=EXTRA, stock=STOCK, rail_l=RAIL_L, roof=ROOF, floor_t=FLOOR, washer_d=WASHER_D, washer_id=WASHER_ID,
        washer_h=WASHER_H, lift_margin=LIFT_MARGIN, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    nut = nut_info(size);  scr = screw_info(str(size, ",10"), head="socket");
    af = struct_val(nut, "width");  hex_h = struct_val(nut, "thickness");
    d = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    hole_d = d*1.1;                            // ISO 273 normal clearance as BOSL2 draws it at $slop 0
    afp = af + 2*clr;                          // pocket across flats
    pocket_h = hex_h + extra;  body_h = pocket_h + nut_roof;
    need = washer_h + roof + clr + nut_roof + hex_h;   // head underside to the hex nut's bottom face
    bolt_l = [for (l = [8, 10, 12, 16, 20, 25, 30]) if (l >= need) l][0];
    tip_drop = max(0, (bolt_l - need) - extra);        // bolt tip below the turn nut's underside
    mouth = nut_w + 2*clr;  chan = nut_l + 2*clr;
    nut_z = floor_t + clr + tip_drop;                  // turn nut underside
    lip_z = nut_z + body_h + clr;  rail_h = lip_z + roof;
    head_z = rail_h + washer_h + 2*draw_clr;           // head underside: washer and head each seat DRAW_CLR off
    side = (stock - chan)/2;  pocket_wall = (nut_w - afp)/2;
    capture = (nut_l - mouth)/2;                       // under each lip, on the square half of each end
    capture_min = sqrt((nut_l/2)^2 - (nut_w/2)^2) - mouth/2;   // at the rounded corner's edge
    bearing = (washer_d - mouth)/2;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    ang = -90*(1 - win(0, 0.5));                       // -90 locked across the slot, 0 along it
    lift = (rail_h - nut_z + lift_margin)*win(0.5, 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(pocket_wall >= 1.2, "turn nut wall beside the hex pocket under three 0.4 mm lines");
    assert(side >= 2, "rail side wall under 2 mm");
    assert(capture_min > 0, "the rounded corner no longer reaches under the lip");
    assert(bearing > 0 && head_d < washer_d, "washer falls through the mouth");

    // Turn nut plan, its own frame: NUT_W along x, NUT_L along y; (+,+) and (-,-) corners cut to radius NUT_L/2.
    module plan() intersection() {
        square([nut_w, nut_l], center=true);
        union() {
            circle(r=nut_l/2, $fn=4*ceil(FACETS/4));
            translate([-nut_w/2, 0]) square([nut_w/2, nut_l/2]);
            translate([0, -nut_l/2]) square([nut_w/2, nut_l/2]);
        }
    }
    module rail() translate([0, rail_l/2, 0]) rotate([90, 0, 0]) linear_extrude(rail_l) {
        h = stock/2;  s = mouth/2;  c = chan/2;
        polygon([[-h, 0], [h, 0], [h, rail_h], [s, rail_h], [s, lip_z], [c, lip_z], [c, floor_t], [-c, floor_t],
                 [-c, lip_z], [-s, lip_z], [-s, rail_h], [-h, rail_h]]);
    }
    module turn_nut() translate([0, 0, nut_z + lift]) rotate([0, 0, ang]) difference() {
        linear_extrude(body_h) plan();
        down(0.01) nut_trap_inline(pocket_h + 0.01, size, anchor=BOTTOM, spin=90, $slop=clr);
        up(pocket_h - 0.01) screw_hole(size, l=nut_roof + 0.02, anchor=BOTTOM, $slop=0);
    }
    // The hex nut sits DRAW_CLR under its pocket ceiling.
    module hex_nut() translate([0, 0, nut_z + extra - draw_clr + lift]) rotate([0, 0, ang]) difference() {
        zrot(90) linear_sweep(hexagon(id=af - 2*draw_clr), height=hex_h);
        down(0.01) cyl(d=d + 2*draw_clr, h=hex_h + 0.02, anchor=BOTTOM);
    }
    module washer() up(rail_h + draw_clr + lift) difference() {
        cyl(d=washer_d - 2*draw_clr, h=washer_h, anchor=BOTTOM);
        down(0.01) cyl(d=washer_id + 2*draw_clr, h=washer_h + 0.02, anchor=BOTTOM);
    }
    module bolt() up(head_z + lift) {
        cyl(d=head_d - 2*draw_clr, h=head_h, anchor=BOTTOM);
        down(bolt_l) cyl(d=d, h=bolt_l + 0.01, anchor=BOTTOM);
    }
    if (PART == "rail" || PART == "all") rail();
    if (PART == "turn_nut" || PART == "all") turn_nut();
    if (PART == "hex_nut" || PART == "all") hex_nut();
    if (PART == "washer" || PART == "all") washer();
    if (PART == "bolt" || PART == "all") bolt();

    // Analytic volumes: the rail's section, and the turn nut's plan less the pocket and the bolt hole.
    hex = function(s) sqrt(3)/2*s*s;   // area of a hexagon across flats s
    a = nut_w/2;  r = nut_l/2;
    kept = a/2*sqrt(r*r - a*a) + r*r/2*asin(a/r)*PI/180;   // a rounded quadrant's area
    v_rail = (stock*rail_h - chan*(lip_z - floor_t) - mouth*roof)*rail_l;
    v_nut = (nut_w*nut_l/2 + 2*kept)*body_h - hex(afp)*pocket_h - PI*(hole_d/2)^2*nut_roof;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rail\",\"turn_nut\",\"hex_nut\",\"washer\",\"bolt\"],",
        "\"bear\":[[\"turn_nut\",\"rail\"],[\"hex_nut\",\"turn_nut\"],[\"bolt\",\"hex_nut\"],[\"washer\",\"rail\"],",
        "[\"bolt\",\"washer\"]],\"moves\":[\"turn_nut\",\"hex_nut\",\"washer\",\"bolt\"],\"stays\":[\"rail\"],",
        "\"print\":{\"rail\":\"+y\",\"turn_nut\":\"-z\"},\"bought\":[\"hex_nut\",\"washer\",\"bolt\"],\"clr\":", clr, ",",
        "\"analytic\":{\"rail\":", v_rail, ",\"turn_nut\":", v_nut, "}}"));
    if (EMIT) echo("DERIVED", str("size=", size, " mouth=", mouth, " channel=", chan, " rail=", stock, "x", rail_h,
        "x", rail_l, " side_wall=", side, " lip_overhang=", (chan - mouth)/2, " capture_square=", capture,
        " capture_rounded_min=", capture_min, " turn_envelope=", nut_l, " turn_deg=", -ang,
        " nut_body=", nut_w, "x", nut_l, "x", body_h, " pocket_af=", afp, " pocket_wall=", pocket_wall,
        " pocket_wall_lines_0.4=", pocket_wall/0.4, " roof_gap=", clr, " floor_gap=", clr + tip_drop,
        " washer_bearing=", bearing, " bolt=ISO4762 ", size, "x", bolt_l, " grip_to_nut=", need,
        " tip_past_nut=", bolt_l - need, " lift=", lift, " fit_verified=0 clamp_force_modelled=0"));
}
t_slot_hammer_nut(EMIT=true, FACETS=$fn);
