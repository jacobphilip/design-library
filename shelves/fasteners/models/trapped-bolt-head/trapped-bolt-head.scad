// F3-09 trapped bolt head — SOLID-SPEC. mm. 2026-10-19. ISO 4017 M6 hex head in a printed hex well open on +Z.
// Load: tension +Z along the bolt. The head's underside bears down on the well floor (z=FLOOR_T); the ISO 4032 nut
// bears up on the bracket underside (z=-MEM_T). Torque on the nut is reacted by the head's flats on the well's flats.
// Wraps BOSL2: screw_info()/nut_info() for the ISO sizes (head AF 10 x 4, nut AF 10 x 5.2), screw_hole() for the
// ISO 273 medium clearance hole (Ø6.6; the page draws Ø6.5). The well is a plain hexagon sweep at head AF + 2*CLR.
// Geometry, defaults and the Service stroke are web/model.js's. Departures: whole bodies, not half sections, so DEPTH
// 28 is twice the page's 14; the nut is BOSL2's 5.2 (page 5); the bolt is the ISO 4017 stock length that clears the
// nut (M6x16, page 12), so the nut drop and bolt lift grow to clear it. Insert = AFTER (open well), the page's choice.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's test spec); set HEAD_AF to the MEASURED head (the row
// says so) and switch CLR to slop_measured("PETG", 0.4, "round") once the slop coupon is read.
// Bolt, nut and the 10 mm socket driver are bought envelopes; head and nut drawn DRAW_CLR under on their flats.
// No threads drawn. Torque and pull-out are unknown; no M6 bolts or nuts in inventory.
// Printing: the host floor-down (+z), well open up, no supports, nothing bridges (the hole runs into the open well);
// the bracket upside down (-z), its flange standing. Floor and ligament 3 = 7.5 / 5 lines on 0.4 / 0.6.
// Watch: the head pulling through a thin floor, and the well's corners rounding so the bolt spins.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M6";        // ISO thread; ISO 4017 head and ISO 4032 nut from BOSL2's tables
BOLT_L = 0;         // mm bolt length; 0 picks the shortest ISO 4017 stock length that clears the nut
CLR = 0.20;         // mm well clearance per face, UNVERIFIED
HOLE_SLOP = 0;      // mm $slop given to screw_hole (adds 4x to the ISO 273 clearance diameter)
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
LIG = 3;            // mm ligament, well flat to the boss's outside flat
PLATE_W = 36;       // mm host plate along x
DEPTH = 28;         // mm host plate and bracket along y (page 14 is the half section)
FLOOR_T = 3;        // mm floor under the head
EXTRA = 0.5;        // mm well above the head's top
MEM_T = 4;          // mm bracket (clamped member) thickness
FLANGE_X = 20;      // mm bracket flange's inner face from the bolt axis
FLANGE_T = 4;       // mm flange thickness
FLANGE_H = 40;      // mm flange drop below the bracket
SOCK_R = 7.5;       // mm socket outside radius (Ø15)
SOCK_BELOW = 10;    // mm socket bore below the nut's underside
CAP_T = 2;          // mm socket end wall
HOLDER_R = 4.5;     // mm driver holder radius
HOLDER_L = 8;       // mm driver holder length
HANDLE_R = 15;      // mm driver handle radius (Ø30)
HANDLE_SHOW = 18;   // mm handle drawn, flare included
FLARE = 6;          // mm handle flare to the holder
PARK = 12;          // mm driver parked below its seat at POSE 0
CLEAR = 3;          // mm the nut and bolt clear each other when removed
PART = "all";       // host | bracket | bolt | nut | driver | all | none
POSE = 0;           // Service: 0 tight; .3-.6 socket rises onto the nut; .6-.85 nut runs off down; .85-1 bolt lifts out +Z
$fn = 64;

module trapped_bolt_head(size=SIZE, bolt_l=BOLT_L, clr=CLR, hole_slop=HOLE_SLOP, draw_clr=DRAW_CLR, lig=LIG,
        plate_w=PLATE_W, depth=DEPTH, floor_t=FLOOR_T, extra=EXTRA, mem_t=MEM_T, flange_x=FLANGE_X,
        flange_t=FLANGE_T, flange_h=FLANGE_H, sock_r=SOCK_R, sock_below=SOCK_BELOW, cap_t=CAP_T, holder_r=HOLDER_R,
        holder_l=HOLDER_L, handle_r=HANDLE_R, handle_show=HANDLE_SHOW, flare=FLARE, park=PARK, clear=CLEAR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    nut = nut_info(size);  scr = screw_info(str(size, ",16"), head="hex");
    nut_af = struct_val(nut, "width");  nut_h = struct_val(nut, "thickness");
    d = struct_val(scr, "diameter");  head_af = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    afp = head_af + 2*clr;  afo = afp + 2*lig;  pocket_h = head_h + extra;
    nut_b = -mem_t - nut_h;   // nut underside
    need = floor_t + mem_t + nut_h;   // grip through the nut's underside
    bl = bolt_l > 0 ? bolt_l : [for (l = [12, 16, 20, 25, 30, 35, 40]) if (l >= need) l][0];   // ISO 4017 stock
    tip = floor_t - bl;   // bolt end
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    drop_full = -mem_t - tip + clear;   // nut's top clears the bolt end by CLEAR
    lift_full = bl + pocket_h + clear;   // bolt end clears the well's rim by CLEAR
    drop = drop_full*win(0.6, 0.85);  lift = lift_full*win(0.85, 1);
    sock_top = -mem_t - clr;  sock_b = nut_b - sock_below;   // socket seated: its lip CLR under the bracket
    tz = -park*(1 - win(0.3, 0.6)) - drop;
    x0 = -flange_x - flange_t;  x1 = plate_w/2;
    access = flange_x - max(handle_r, sock_r, holder_r);   // the widest piece of the driver passes the flange's face
    hole_d = d*1.1;   // ISO 273 medium clearance as BOSL2 draws it at $slop 0 (6.6 for M6)
    assert(POSE >= 0 && POSE <= 1);
    assert(lig >= 1.2 && floor_t >= 1.2, "floor or ligament under three 0.4 mm lines");
    assert(bl >= need, "the bolt does not reach through the nut");
    assert(tip > sock_b, "the bolt end hits the socket's end wall");
    assert(afo/sqrt(3) <= plate_w/2 && afo/2 <= depth/2, "hex boss overhangs the plate");
    assert(access > 0, "driver blocked by the bracket flange");

    module host() difference() {
        union() {
            cuboid([plate_w, depth, floor_t], anchor=BOTTOM);
            up(floor_t - 0.01) linear_sweep(hexagon(id=afo), height=pocket_h + 0.01);
        }
        up(floor_t) linear_sweep(hexagon(id=afp), height=pocket_h + 0.01);
        down(0.01) screw_hole(size, l=floor_t + 0.02, anchor=BOTTOM, $slop=hole_slop);
    }
    module bracket() difference() {
        union() {
            translate([x0, -depth/2, -mem_t]) cube([x1 - x0, depth, mem_t]);
            translate([x0, -depth/2, -mem_t - flange_h]) cube([flange_t, depth, flange_h + 0.01]);
        }
        down(mem_t + 0.01) screw_hole(size, l=mem_t + 0.02, anchor=BOTTOM, $slop=hole_slop);
    }
    module bolt() up(lift) {
        up(floor_t) linear_sweep(hexagon(id=head_af - 2*draw_clr), height=head_h);
        up(tip) cyl(d=d, h=bl + 0.01, anchor=BOTTOM);
    }
    module nutp() down(drop) up(nut_b) difference() {
        linear_sweep(hexagon(id=nut_af - 2*draw_clr), height=nut_h);
        down(0.01) cyl(d=d + 2*draw_clr, h=nut_h + 0.02, anchor=BOTTOM);
    }
    module driver() up(tz) {
        cap = sock_b - cap_t;
        difference() {
            up(sock_b) cyl(r=sock_r, h=sock_top - sock_b, anchor=BOTTOM);
            up(sock_b) linear_sweep(hexagon(id=nut_af + 2*draw_clr), height=sock_top - sock_b + 0.01);
        }
        up(cap) cyl(r=sock_r, h=cap_t + 0.01, anchor=BOTTOM);
        up(cap - holder_l) cyl(r=holder_r, h=holder_l + 0.01, anchor=BOTTOM);
        up(cap - holder_l - flare) cyl(r1=handle_r, r2=holder_r, h=flare + 0.01, anchor=BOTTOM);
        up(cap - holder_l - handle_show) cyl(r=handle_r, h=handle_show - flare + 0.01, anchor=BOTTOM);
    }
    if (PART == "host" || PART == "all") host();
    if (PART == "bracket" || PART == "all") bracket();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "nut" || PART == "all") nutp();
    if (PART == "driver" || PART == "all") driver();

    hex = function(s) sqrt(3)/2*s*s;   // area of a hexagon across flats s
    v_host = plate_w*depth*floor_t - PI*(hole_d/2)^2*floor_t + (hex(afo) - hex(afp))*pocket_h;
    v_bracket = (x1 - x0)*depth*mem_t - PI*(hole_d/2)^2*mem_t + flange_t*depth*flange_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"host\",\"bracket\",\"bolt\",\"nut\",\"driver\"],",
        "\"bear\":[[\"bolt\",\"host\"],[\"nut\",\"bracket\"],[\"bolt\",\"nut\"],[\"host\",\"bracket\"]],",
        "\"moves\":[\"driver\",\"nut\",\"bolt\"],\"stays\":[\"host\",\"bracket\"],",
        "\"print\":{\"host\":\"+z\",\"bracket\":\"-z\"},\"bought\":[\"bolt\",\"nut\",\"driver\"],\"clr\":", clr, ",",
        "\"analytic\":{\"host\":", v_host, ",\"bracket\":", v_bracket, "}}"));
    if (EMIT) echo("DERIVED", str("size=", size, " bolt=ISO4017 ", size, "x", bl, " head_af=", head_af,
        " head_h=", head_h, " well_af=", afp, " head_drawn_af=", head_af - 2*draw_clr, " clr_per_face=", clr,
        " well_h=", pocket_h, " boss_af=", afo, " ligament=", lig, " lig_lines_0.4=", lig/0.4, " lig_lines_0.6=", lig/0.6,
        " floor=", floor_t, " floor_lines_0.4=", floor_t/0.4, " floor_lines_0.6=", floor_t/0.6,
        " nut=ISO4032 nut_af=", nut_af, " nut_h=", nut_h, " hole_d=", hole_d + 4*hole_slop,
        " bolt_proud_of_nut=", nut_b - tip, " nut_drop=", drop_full, " bolt_lift=", lift_full,
        " driver_access=", access, " fit_verified=0"));
}
trapped_bolt_head(EMIT=true, FACETS=$fn);
