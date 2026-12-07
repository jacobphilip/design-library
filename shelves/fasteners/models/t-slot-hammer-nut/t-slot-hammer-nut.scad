// F3-04 T-slot hammer nut — SOLID-SPEC. mm. 2026-10-19. A short printed 20-series-analogue T-slot rail for a bought M5 hammer nut.
// Load: tension +Z along the bolt. The nut's ears bear up on the lip undersides (z=UNDER); the ISO 4762 head bears down
// on the lip tops (bevel lands). Torque (Q) is taken by the ear end flats on the channel sides, CLR per face.
// Wraps BOSL2: screw_info() for the ISO 4762 M5 head and 4 AF socket, teardrop2d() for the floor relief. Profile,
// defaults (slot 7, lips 3, bevel 0.5, floor 2, walls 3, drop 1) and the Service stroke are web/model.js's.
// Departures, my choices: RAIL_L 32 (page sections 16) so the nut can slide along the slot; the page's 60 mm access
// fence is not printed (it is a neighbour, not the rail); a Ø5.5+2CLR teardrop relief through the floor, because the
// stock M5x8 that passes the nut ends 0.05 above the floor and would bottom on it. Real hammer nuts cam square on
// tightening; this one is drawn as the page's chamfered 14x6x4 block, turned by hand.
// MEASURED: nothing. The hammer-nut envelope is the page's illustrative profile, not a SKU drawing: measure the bought
// nut (nut_sku). CLR 0.20 per face is UNVERIFIED. Torque and pull-out unknown; lip peel is the question.
// Nut, bolt and driver are bought envelopes, drawn DRAW_CLR under where they seat. No threads drawn.
// Head land on the bevelled lips is only 0.25 mm radial (DERIVED head_land): use an ISO 7089 M5 washer in service.
// Printing: PETG, on its END (+y, the slot axis vertical), so the profile is a plain prism: no lip overhang, and the
// relief's teardrop points up the build. Floor-down (the page's note) would leave a 3.7 mm lip ledge. Lips 3 =
// 7.5 / 5 lines on 0.4 / 0.6. Watch: layer adhesion across the lip roots; check for whitening at first snug.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M5";        // ISO thread for the bolt, from BOSL2's tables
CLR = 0.20;         // mm clearance per face (ear flats to channel sides), UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
NUT_L = 14;         // mm hammer nut length (ear to ear), page's illustrative envelope
NUT_W = 6;          // mm hammer nut width (enters along the slot)
NUT_H = 4;          // mm hammer nut thickness
NUT_CORNER = 2;     // mm corner chamfer that lets the nut turn in the channel
SLOT_W = 7;         // mm slot width between the lips
LIP_T = 3;          // mm lip thickness (>= 3 walls on 0.6)
ENTRY_CHAMFER = 0.5;// mm bevel on the slot's top edges
FLOOR_T = 2;        // mm rail floor
LOWER = 1;          // mm the nut drops below the lips to turn
WALL = 3;           // mm channel side wall
RAIL_L = 32;        // mm rail length along y (my choice; page section 16)
BIT_L = 18;         // mm hex bit length
HOLDER_R = 4.5;     // mm bit holder radius
HOLDER_L = 8;       // mm bit holder length
HANDLE_R = 15;      // mm driver handle radius
HANDLE_SHOW = 16;   // mm handle drawn, flare included
FLARE = 6;          // mm handle flare to the holder
PARK = 10;          // mm driver parked above its seat at POSE 0
TRAVEL = 45;        // mm bolt lift out of the rail
NUT_TRAVEL = 19;    // mm nut lift out through the slot
TILT = 15;          // deg nut tilt as it leaves
PART = "all";       // rail | bolt | nut | driver | all | none
POSE = 0;           // Service: 0 tight; .3-.6 driver seats; .6-.78 bolt out; .78-.82 nut drops; .82-.9 turns 90; .9-1 lifts, tilts
$fn = 64;

module t_slot_hammer_nut(size=SIZE, clr=CLR, draw_clr=DRAW_CLR, nut_l=NUT_L, nut_w=NUT_W, nut_h=NUT_H,
        nut_corner=NUT_CORNER, slot_w=SLOT_W, lip_t=LIP_T, entry_chamfer=ENTRY_CHAMFER, floor_t=FLOOR_T,
        lower=LOWER, wall=WALL, rail_l=RAIL_L, bit_l=BIT_L, holder_r=HOLDER_R, holder_l=HOLDER_L,
        handle_r=HANDLE_R, handle_show=HANDLE_SHOW, flare=FLARE, park=PARK, travel=TRAVEL,
        nut_travel=NUT_TRAVEL, tilt=TILT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    scr = screw_info(str(size, ",10"), head="socket", drive="hex");
    d = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    key = struct_val(scr, "drive_size");  socket_d = struct_val(scr, "drive_depth");
    cav = nut_l/2 + clr;  xo = cav + wall;  si = slot_w/2;  ch = entry_chamfer;
    under = floor_t + lower + nut_h;  top = under + lip_t;
    relief_d = d*1.1 + 2*clr;   // ISO 273 normal clearance plus CLR, through the floor
    need = lip_t + draw_clr + nut_h;   // shank from the head to the nut's bottom face
    bolt_l = [for (l = [6, 8, 10, 12, 16, 20]) if (l >= need) l][0];   // ISO 4762 stock length that passes the nut
    head_b = top + draw_clr;  tip = head_b - bolt_l;
    seat = head_b + head_h - socket_d + clr;   // bit tip, CLR short of the socket floor
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    lift = travel*win(0.6, 0.78);  drop = (lower - draw_clr)*win(0.78, 0.82);
    ang = 90*win(0.82, 0.9);  nz = -drop + nut_travel*win(0.9, 1);  tl = tilt*win(0.96, 1);
    tz = seat + park*(1 - win(0.3, 0.6)) + lift;
    r_turn = norm([nut_l/2, nut_w/2 - nut_corner]);   // the nut's farthest corner as it turns
    overlap = (nut_l - slot_w)/2;  entry = (slot_w - nut_w)/2;  head_land = head_d/2 - si - ch;
    access = norm([max(0, si + ch - key/(sqrt(3))), seat - top]);
    assert(POSE >= 0 && POSE <= 1);
    assert(lip_t >= 1.8, "lips under three 0.6 mm lines");
    assert(r_turn < cav, "the nut's corners bind on the channel sides as it turns; raise NUT_CORNER");
    assert(entry >= clr, "the nut does not enter the slot at CLR");
    assert(overlap >= 2, "ears overlap the lips by under 2 mm");
    assert(head_land > 0, "bolt head falls into the slot");
    assert(tip > 0, "bolt stands below the rail");

    module profile() polygon([[-xo, 0], [xo, 0], [xo, top], [si + ch, top], [si, top - ch], [si, under],
        [cav, under], [cav, floor_t], [-cav, floor_t], [-cav, under], [-si, under], [-si, top - ch],
        [-si - ch, top], [-xo, top]]);
    module rail() difference() {
        rotate([90, 0, 0]) linear_extrude(rail_l, center=true) profile();
        down(0.01) linear_extrude(floor_t + 0.02) teardrop2d(d=relief_d, ang=45);
    }
    module bolt() up(lift) difference() {
        union() {
            up(head_b) cyl(d=head_d, h=head_h, anchor=BOTTOM);
            up(tip) cyl(d=d, h=bolt_l + 0.01, anchor=BOTTOM);
        }
        up(head_b + head_h - socket_d) linear_sweep(hexagon(id=key), height=socket_d + 0.01);
    }
    module nutp() {
        l = nut_l/2 - draw_clr;  w = nut_w/2 - draw_clr;  k = nut_corner;  h = nut_h - draw_clr;
        translate([0, 0, floor_t + lower + h/2 + nz]) rotate([0, tl, 0]) rotate([0, 0, ang]) difference() {
            linear_extrude(h, center=true) polygon([[-l, -w + k], [-l + k, -w], [l - k, -w], [l, -w + k],
                [l, w - k], [l - k, w], [-l + k, w], [-l, w - k]]);
            cyl(d=d + 2*draw_clr, h=h + 0.02);
        }
    }
    module driver() up(tz) {
        linear_sweep(hexagon(id=key - 2*draw_clr), height=bit_l);
        up(bit_l - 0.01) cyl(r=holder_r, h=holder_l + 0.01, anchor=BOTTOM);
        up(bit_l + holder_l - 0.01) cyl(r1=holder_r, r2=handle_r, h=flare + 0.01, anchor=BOTTOM);
        up(bit_l + holder_l + flare - 0.01) cyl(r=handle_r, h=handle_show - flare + 0.01, anchor=BOTTOM);
    }
    if (PART == "rail" || PART == "all") rail();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "nut" || PART == "all") nutp();
    if (PART == "driver" || PART == "all") driver();

    rr = relief_d/2;
    a_prof = 2*xo*top - 2*cav*(under - floor_t) - 2*si*(top - under) - ch*ch;
    v_rail = a_prof*rail_l - (0.75*PI*rr*rr + rr*rr)*floor_t;   // teardrop2d at 45: circle plus its point
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rail\",\"bolt\",\"nut\",\"driver\"],",
        "\"bear\":[[\"nut\",\"rail\"],[\"bolt\",\"rail\"],[\"bolt\",\"nut\"]],",
        "\"moves\":[\"driver\",\"bolt\",\"nut\"],\"stays\":[\"rail\"],",
        "\"print\":{\"rail\":\"+y\"},\"bought\":[\"bolt\",\"nut\",\"driver\"],\"clr\":", clr, ",",
        "\"analytic\":{\"rail\":", v_rail, "}}"));
    if (EMIT) echo("DERIVED", str("bolt=ISO4762 ", size, "x", bolt_l, " nut=20-series hammer ", nut_l, "x", nut_w, "x",
        nut_h, " slot_w=", slot_w, " lip_t=", lip_t, " lip_lines_0.4=", lip_t/0.4, " lip_lines_0.6=", lip_t/0.6,
        " entry_chamfer=", ch, " ear_overlap=", overlap, " hammer_entry_per_side=", entry, " head_land=", head_land,
        " channel_half=", cav, " ear_flat_clr=", clr, " turn_radius=", r_turn, " turn_margin=", cav - r_turn,
        " lip_underside_z=", under, " lip_top_z=", top, " nut_drop=", lower, " thread_engagement=", nut_h,
        " bolt_tip_z=", tip, " relief_d=", relief_d, " rail_w=", 2*xo, " rail_l=", rail_l,
        " driver_access=", access, " nut_angle=", ang, " fit_verified=0"));
}
t_slot_hammer_nut(EMIT=true, FACETS=$fn);
