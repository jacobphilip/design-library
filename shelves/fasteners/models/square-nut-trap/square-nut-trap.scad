// F3-03 drop-in square-nut trap — SOLID-SPEC. mm. 2026-10-19. DIN 557 M5 nut in a printed square pocket open on +Z.
// Load: tension +Z along the bolt. The ISO 4762 head bears up on the bracket underside (z=-MEM_T); the nut bears
// down on the pocket floor (z=FLOOR_T). Torque is taken on the pocket's four flats at CLR per face.
// Wraps BOSL2: nut_info(shape="square")/screw_info() for the sizes (DIN 557 M5: AF 8 x 4), screw_hole() for the
// ISO 273 normal clearance hole (Ø5.5, the page's hole_r 2.75). The pocket is rect(rounding=CORNER_R), not
// nut_trap_inline(), which cuts square corners; F3-03 wants a printed fillet >= nozzle/2. Geometry, defaults and the
// Service stroke are web/model.js's. Departures: whole bodies, not half sections, so DEPTH 24 is twice the page's
// 12; EXTRA 1.0 (page 0.5) is my choice so the stock M5x12 stays inside the pocket; bolt socket and bit are 4 AF hex.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's test spec); size AF to the MEASURED nut (the row
// says so), and switch CLR to slop_measured("PETG", 0.4, "round") once the slop coupon is read.
// Nut, bolt and driver are bought envelopes; the nut is drawn DRAW_CLR under on its flats and bore, sharp-cornered.
// No threads drawn. Torque and pull-out are unknown; no square nuts in inventory.
// Corner fit: a sharp nut corner clears the fillet when CLR >= CORNER_R*(1-1/sqrt(2)) (0.09 at 0.3); asserted.
// Printing: the host pocket-up (+z) on the plate, no supports, nothing bridges (the hole runs into the open
// pocket); the bracket upside down (-z), its flange standing. Ligament and floor 3 = 7.5 / 5 lines on 0.4 / 0.6.
// Watch: the pocket corners crack before the nut does; check for whitening at first snug.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M5";        // ISO thread; DIN 557 square nut from BOSL2's tables (M5: AF 8 x 4)
CLR = 0.20;         // mm pocket clearance per face, UNVERIFIED
HOLE_SLOP = 0;      // mm $slop given to screw_hole (adds 4x to the ISO 273 clearance diameter)
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
CORNER_R = 0.3;     // mm printed inside corner radius of the pocket (>= nozzle/2)
LIG = 3;            // mm ligament, pocket flat to the boss's outside face
PLATE_W = 36;       // mm host plate along x
DEPTH = 24;         // mm host plate and bracket along y
FLOOR_T = 3;        // mm plate under the nut
EXTRA = 1.0;        // mm pocket above the nut's top (my choice; page 0.5)
MEM_T = 4;          // mm bracket (clamped member) thickness
FLANGE_X = 20;      // mm bracket flange's inner face from the bolt axis
FLANGE_T = 4;       // mm flange thickness
FLANGE_H = 30;      // mm flange drop below the bracket
BIT_L = 18;         // mm hex bit length
HOLDER_R = 4.5;     // mm bit holder radius
HOLDER_L = 8;       // mm bit holder length
HANDLE_R = 15;      // mm driver handle radius (Ø30)
HANDLE_SHOW = 16;   // mm handle drawn, flare included
FLARE = 6;          // mm handle flare to the holder
PARK = 8;           // mm driver parked below its seat at POSE 0
PART = "all";       // host | bracket | bolt | nut | driver | all | none
POSE = 0;           // Service: 0 tight; .3-.6 driver rises; .6-.85 bolt backs out; .85-1 nut lifts out
$fn = 64;

module square_nut_trap(size=SIZE, clr=CLR, hole_slop=HOLE_SLOP, draw_clr=DRAW_CLR, corner_r=CORNER_R, lig=LIG,
        plate_w=PLATE_W, depth=DEPTH, floor_t=FLOOR_T, extra=EXTRA, mem_t=MEM_T, flange_x=FLANGE_X,
        flange_t=FLANGE_T, flange_h=FLANGE_H, bit_l=BIT_L, holder_r=HOLDER_R, holder_l=HOLDER_L, handle_r=HANDLE_R,
        handle_show=HANDLE_SHOW, flare=FLARE, park=PARK, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    nut = nut_info(size, shape="square");  scr = screw_info(str(size, ",10"), head="socket", drive="hex");
    af = struct_val(nut, "width");  nut_h = struct_val(nut, "thickness");
    d = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    key = struct_val(scr, "drive_size");  socket_d = struct_val(scr, "drive_depth");
    afp = af + 2*clr;  afo = afp + 2*lig;  pocket_h = nut_h + extra;
    corner_need = corner_r*(1 - 1/sqrt(2));   // clearance a sharp nut corner needs to clear the fillet
    head_b = -mem_t - head_h;  seat = head_b + socket_d - clr;   // bit tip, CLR short of the socket floor
    need = mem_t + floor_t + nut_h;   // grip through the nut's top face
    bolt_l = [for (l = [6, 8, 10, 12, 16, 20, 25, 30]) if (l >= need) l][0];   // the ISO 4762 stock length that clears it
    travel = bolt_l + 2;  lift = pocket_h + 4;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    drop = travel*win(0.6, 0.85);  nut_up = lift*win(0.85, 1);
    tz = seat - park + park*win(0.3, 0.6) - drop;
    x0 = -flange_x - flange_t;  x1 = plate_w/2 + 4;
    access = flange_x - handle_r;   // the handle is the widest piece of the driver; it passes the flange's face
    hole_d = d*1.1;                 // ISO 273 normal clearance as BOSL2 draws it at $slop 0 (5.5 for M5)
    assert(POSE >= 0 && POSE <= 1);
    assert(lig >= 1.2, "ligament under three 0.4 mm lines");
    assert(corner_r >= 0.2, "pocket corner radius under nozzle/2 for 0.4");
    assert(clr >= corner_need, "pocket fillet binds the nut's corners; raise CLR or lower CORNER_R");
    assert(bolt_l - need <= extra, "the stock bolt stands above the pocket; raise EXTRA");
    assert(afo/2 <= plate_w/2 && afo/2 <= depth/2, "square boss overhangs the plate");
    assert(access > 0, "driver handle blocked by the bracket flange");

    module host() difference() {
        union() {
            cuboid([plate_w, depth, floor_t], anchor=BOTTOM);
            up(floor_t) cuboid([afo, afo, pocket_h], anchor=BOTTOM);
        }
        up(floor_t) linear_sweep(rect(afp, rounding=corner_r), height=pocket_h + 0.01);
        down(0.01) screw_hole(size, l=floor_t + 0.02, anchor=BOTTOM, $slop=hole_slop);
    }
    module bracket() difference() {
        union() {
            translate([x0, -depth/2, -mem_t]) cube([x1 - x0, depth, mem_t]);
            translate([x0, -depth/2, -mem_t - flange_h]) cube([flange_t, depth, flange_h + 0.01]);
        }
        down(mem_t + 0.01) screw_hole(size, l=mem_t + 0.02, anchor=BOTTOM, $slop=hole_slop);
    }
    module bolt() down(drop) difference() {
        union() {
            up(head_b) cyl(d=head_d, h=head_h, anchor=BOTTOM);
            up(-mem_t - 0.01) cyl(d=d, h=bolt_l + 0.01, anchor=BOTTOM);
        }
        up(head_b - 0.01) linear_sweep(hexagon(id=key), height=socket_d + 0.01);
    }
    module nutp() up(floor_t + nut_up) difference() {
        cuboid([af - 2*draw_clr, af - 2*draw_clr, nut_h], anchor=BOTTOM);
        down(0.01) cyl(d=d + 2*draw_clr, h=nut_h + 0.02, anchor=BOTTOM);
    }
    module driver() up(tz) {
        down(bit_l) linear_sweep(hexagon(id=key - 2*draw_clr), height=bit_l);
        down(bit_l + holder_l) cyl(r=holder_r, h=holder_l + 0.01, anchor=BOTTOM);
        down(bit_l + holder_l + flare) cyl(r1=handle_r, r2=holder_r, h=flare + 0.01, anchor=BOTTOM);
        down(bit_l + holder_l + handle_show) cyl(r=handle_r, h=handle_show - flare + 0.01, anchor=BOTTOM);
    }
    if (PART == "host" || PART == "all") host();
    if (PART == "bracket" || PART == "all") bracket();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "nut" || PART == "all") nutp();
    if (PART == "driver" || PART == "all") driver();

    sq = function(s, r) s*s - (4 - PI)*r*r;   // area of a square of side s with corners rounded r
    v_host = plate_w*depth*floor_t - PI*(hole_d/2)^2*floor_t + (afo*afo - sq(afp, corner_r))*pocket_h;
    v_bracket = (x1 - x0)*depth*mem_t - PI*(hole_d/2)^2*mem_t + flange_t*depth*flange_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"host\",\"bracket\",\"bolt\",\"nut\",\"driver\"],",
        "\"bear\":[[\"bolt\",\"bracket\"],[\"nut\",\"host\"],[\"bolt\",\"nut\"],[\"host\",\"bracket\"]],",
        "\"moves\":[\"driver\",\"bolt\",\"nut\"],\"stays\":[\"host\",\"bracket\"],",
        "\"print\":{\"host\":\"+z\",\"bracket\":\"-z\"},\"bought\":[\"bolt\",\"nut\",\"driver\"],\"clr\":", clr, ",",
        "\"analytic\":{\"host\":", v_host, ",\"bracket\":", v_bracket, "}}"));
    if (EMIT) echo("DERIVED", str("size=", size, " nut=DIN557 nut_af=", af, " nut_h=", nut_h, " pocket_af=", afp,
        " nut_drawn_af=", af - 2*draw_clr, " clr_per_face=", clr, " corner_r=", corner_r,
        " corner_clr_need=", corner_need, " corner_allowance=", clr - corner_need, " pocket_h=", pocket_h,
        " boss_sq=", afo, " ligament=", lig, " lig_lines_0.4=", lig/0.4, " lig_lines_0.6=", lig/0.6,
        " floor=", floor_t, " floor_lines_0.4=", floor_t/0.4, " floor_lines_0.6=", floor_t/0.6,
        " hole_d=", hole_d + 4*hole_slop, " bolt_l=", bolt_l, " bolt_proud_of_nut=", bolt_l - need,
        " bolt_backout=", travel, " nut_lift=", lift, " driver_access=", access, " head_gap=", drop,
        " fit_verified=0"));
}
square_nut_trap(EMIT=true, FACETS=$fn);
