// F7-01..F7-04 bolted pad. mm. 2026-10-19. A printed pad (48 x 30 x 12) bolted to a 5 mm steel plate with an M6.
// Load: tension +Z. Head -> washer -> seat -> plate top; nut -> plate underside. The seat is the pad top under the
// washer (KIND 0 plain, 2 standoff, 3 wide washer) or the limiter's top (KIND 1): then the pad carries no clamp.
// Wraps BOSL2: screw_info()/nut_info() for ISO 4017 / 4032 M6, screw_hole() for the ISO 273 Ø6.6 hole ($slop 0).
// From web/model.js (2026-09-25): whole bodies, not +Y halves; pad 48 x 30 centred on the bolt, as its header
// states; plate 80 x 30 (depth chosen); nut height 5.2 is BOSL2's ISO 4032, the page drew 5. Upstand wall 4 x 30
// at x 20 is the page's: it is what the Ø24 driver handle has to clear. WALL_H=0 leaves it off.
// POSE 0 tight; tools seat 0-.4, nut drops .4-.7, bolt lifts out .7-1. The page's creep window is not drawn:
// creep is what the printed test measures (gap under the nut), not geometry. Preload and torque unknown.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (limiter bore Ø9.4). Bought parts drawn DRAW_CLR under on the
// faces they seat on; no threads drawn. Limiter Ø9 x Ø6.4 x 12 and standoff Ø10 x 25 are generic steel, no SKU.
// Print one pad per case: KIND 1 has the Ø9.4 bore, the others Ø6.6. PETG, bottom on the bed (+z), no supports,
// nothing bridges. Watch: elephant's foot in the limiter bore, and the pad top flat under the washer.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
KIND = 0;           // 0 plain (F7-01) | 1 limiter (F7-02) | 2 standoff (F7-03) | 3 ISO 7093-1 washer (F7-04)
PAD_W = 48;         // mm pad along x
PAD_D = 30;         // mm pad along y
PAD_T = 12;         // mm pad thickness (the clamped length in KIND 0, 2, 3)
WALL_X = 20;        // mm upstand wall's inner face from the bolt axis
WALL_T = 4;         // mm upstand wall thickness
WALL_H = 30;        // mm upstand wall above the pad top (0 = no wall)
CLR = 0.20;         // mm clearance per face (limiter in its bore), UNVERIFIED
HOLE_SLOP = 0;      // mm $slop given to screw_hole (adds 4x to the ISO 273 Ø6.6)
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
PLATE_W = 80;       // mm steel plate along x
PLATE_D = 30;       // mm steel plate along y (chosen)
PLATE_T = 5;        // mm steel plate thickness
W_ID = 6.4;         // mm washer bore, ISO 7089 / 7093-1 M6
W_T = 1.6;          // mm washer thickness, ISO 7089 / 7093-1 M6
W_OD_N = 12;        // mm ISO 7089 M6 washer OD (KIND 0, 1, 2)
W_OD_L = 18;        // mm ISO 7093-1 M6 washer OD (KIND 3)
LIM_OD = 9;         // mm limiter sleeve OD
LIM_ID = 6.4;       // mm limiter sleeve bore
LIM_LEN = 12;       // mm limiter length (pad is 12: shorter, the pad carries first; longer, the pad is loose)
SP_OD = 10;         // mm standoff OD (bore W_ID)
SP_H = 25;          // mm standoff length
PROUD = 3;          // mm bolt past the nut, minimum, before rounding to a stock length
SOCK_RO = 7;        // mm nut driver socket outer radius (Ø14)
SOCK_L = 18;        // mm socket length
SOCK_LIFT = 0.5;    // mm socket's mouth above the head's underside, seated
SHANK_R = 3.5;      // mm driver shank radius
SHANK_L = 8;        // mm driver shank length
HAND_R = 12;        // mm driver handle radius (Ø24)
HAND_CONE = 5;      // mm handle flare
HAND_SHOW = 22;     // mm handle drawn above the flare
JAW_T = 4;          // mm wrench jaw width (y)
JAW_L = 9;          // mm wrench jaw reach past the axis (x)
JAW_H = 4;          // mm wrench thickness (z)
WR_L = 60;          // mm wrench drawn from the axis to the handle end
WR_W = 12;          // mm wrench handle width
PARK = 35;          // mm driver parked above its seat at POSE 0
WR_PARK = 45;       // mm wrench parked along -x at POSE 0
PART = "all";       // pad | plate | bolt | nut | washer | limiter | standoff | driver | wrench | all | none
POSE = 0;           // Service: 0 tight; tools seat 0-.4; nut drops .4-.7; bolt lifts out .7-1
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module bolted_pad(kind=KIND, pad_w=PAD_W, pad_d=PAD_D, pad_t=PAD_T, wall_x=WALL_X, wall_t=WALL_T, wall_h=WALL_H,
        clr=CLR, hole_slop=HOLE_SLOP, draw_clr=DRAW_CLR, plate_w=PLATE_W, plate_d=PLATE_D, plate_t=PLATE_T,
        w_id=W_ID, w_t=W_T, w_od_n=W_OD_N, w_od_l=W_OD_L, lim_od=LIM_OD, lim_id=LIM_ID, lim_len=LIM_LEN,
        sp_od=SP_OD, sp_h=SP_H, proud=PROUD, sock_ro=SOCK_RO, sock_l=SOCK_L, sock_lift=SOCK_LIFT,
        shank_r=SHANK_R, shank_l=SHANK_L, hand_r=HAND_R, hand_cone=HAND_CONE, hand_show=HAND_SHOW,
        jaw_t=JAW_T, jaw_l=JAW_L, jaw_h=JAW_H, wr_l=WR_L, wr_w=WR_W, park=PARK, wr_park=WR_PARK,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);  dc = draw_clr;
    scr = screw_info("M6,30", head="hex");  nut = nut_info("M6");
    d = struct_val(scr, "diameter");  head_af = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    nut_af = struct_val(nut, "width");  nut_h = struct_val(nut, "thickness");
    hole_d = d*1.1 + 4*hole_slop;               // ISO 273 medium, as BOSL2 draws screw_hole at $slop 0
    lim = kind == 1;  spc = kind == 2 ? sp_h : 0;  w_od = kind == 3 ? w_od_l : w_od_n;
    bore_d = lim ? lim_od + 2*c : hole_d;
    w_bot = lim ? max(pad_t, lim_len) : pad_t;  w_top = w_bot + w_t;  hb = w_top + spc;   // head underside
    grip = hb + plate_t;  need = grip + nut_h + proud;
    bolt_l = [for (l = [10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80]) if (l >= need) l][0];  // ISO 4017 stock
    nut_top = -plate_t - dc;  nut_z = -plate_t - nut_h + dc;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    rise = win(0, 0.4);
    nut_drop = (bolt_l - hb - plate_t) + 2;     // nut clears the bolt's end by 2
    drop = nut_drop*win(0.4, 0.7);
    lift = (bolt_l + 6)*win(0.7, 1);            // bolt's end 6 above the head's seat
    z0 = hb + sock_lift;  z1 = z0 + sock_l;  z2 = z1 + shank_l;
    tz = park*(1 - rise) + lift;
    wr_x = -wr_park*(1 - rise);
    jy = nut_af/2 + c;  zj = nut_z + (nut_h - 2*dc - jaw_h)/2;
    wall_top = pad_t + wall_h;
    rmax = wall_h <= 0 ? 0 : (z2 < wall_top ? hand_r : (z0 < wall_top ? sock_ro : 0));
    access = wall_x - rmax;
    seat_area = PI/4*(w_od*w_od - w_id*w_id);
    lim_short = lim ? pad_t - lim_len : 0;
    stretch = grip/(206000*20.1)*1000;         // mm per kN, E 206 GPa, As 20.1 mm² (M6)
    assert(POSE >= 0 && POSE <= 1);
    assert(kind >= 0 && kind <= 3 && kind == floor(kind), "KIND is 0, 1, 2 or 3");
    assert(!is_undef(bolt_l), "no ISO 4017 stock length long enough");
    assert(w_od/2 < wall_x, "washer under the wall");
    assert(pad_w/2 >= wall_x + wall_t, "wall overhangs the pad");
    assert(lim_id > d && w_id > d, "bolt binds in the washer or sleeve");
    assert(jaw_h <= nut_h - 2*dc, "wrench thicker than the nut");
    assert(access > 0, "the driver is blocked by the wall");
    assert(pad_d/2 - bore_d/2 >= 3*0.4, "bore breaks the pad's side");

    module ring(ro, ri, h) difference() {
        cylinder(h=h, r=ro);
        translate([0, 0, -0.01]) cylinder(h=h + 0.02, r=ri);
    }
    module hexp(af, h) cylinder(h=h, r=af/sqrt(3), $fn=6);   // flats on ±y
    module pad() difference() {
        union() {
            translate([-pad_w/2, -pad_d/2, 0]) cube([pad_w, pad_d, pad_t]);
            if (wall_h > 0) translate([wall_x, -pad_d/2, pad_t - 0.01]) cube([wall_t, pad_d, wall_h + 0.01]);
        }
        if (lim) translate([0, 0, -0.01]) cylinder(h=pad_t + 0.02, d=bore_d);
        else down(0.01) screw_hole("M6", l=pad_t + 0.02, anchor=BOTTOM, $slop=hole_slop);
    }
    module plate() translate([0, 0, -plate_t + dc]) difference() {
        translate([-plate_w/2, -plate_d/2, 0]) cube([plate_w, plate_d, plate_t - 2*dc]);
        translate([0, 0, -0.01]) cylinder(h=plate_t, d=hole_d);
    }
    module washer() translate([0, 0, w_bot + dc]) ring(w_od/2, w_id/2, w_t - 2*dc);
    module limiter() translate([0, 0, dc]) ring(lim_od/2, lim_id/2, lim_len - 2*dc);
    module standoff() translate([0, 0, w_top + dc]) ring(sp_od/2, w_id/2, spc - 2*dc);
    module bolt() up(lift) {
        translate([0, 0, hb]) hexp(head_af, head_h);
        translate([0, 0, hb - bolt_l]) cylinder(h=bolt_l + 0.01, d=d);
    }
    module nutp() translate([0, 0, nut_z - drop]) difference() {
        hexp(nut_af - 2*dc, nut_h - 2*dc);
        translate([0, 0, -0.01]) cylinder(h=nut_h, d=d + 2*c);
    }
    module driver() up(tz) {
        bore = sock_l - 4;                      // chosen: hex bore 14 deep, 4 of drive end above it
        translate([0, 0, z0]) difference() {
            cylinder(h=sock_l, r=sock_ro);
            translate([0, 0, -0.01]) hexp(head_af + 2*c, bore + 0.01);
        }
        translate([0, 0, z1 - 0.01]) cylinder(h=shank_l + 0.02, r=shank_r);
        translate([0, 0, z2]) cylinder(h=hand_cone + 0.01, r1=shank_r, r2=hand_r);
        translate([0, 0, z2 + hand_cone]) cylinder(h=hand_show, r=hand_r);
    }
    module wrench() translate([wr_x, 0, zj - drop]) {
        translate([-jaw_l, jy, 0]) cube([2*jaw_l, jaw_t, jaw_h]);
        translate([-jaw_l, -jy - jaw_t, 0]) cube([2*jaw_l, jaw_t, jaw_h]);
        translate([-jaw_l - 6, -jy - jaw_t, 0]) cube([6.01, 2*(jy + jaw_t), jaw_h]);
        translate([-wr_l, -wr_w/2, 0]) cube([wr_l - jaw_l - 5.99, wr_w, jaw_h]);
    }
    if (PART == "pad" || PART == "all") pad();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "washer" || PART == "all") washer();
    if (lim && (PART == "limiter" || PART == "all")) limiter();
    if (spc > 0 && (PART == "standoff" || PART == "all")) standoff();
    if (PART == "bolt" || PART == "all") bolt();
    if (PART == "nut" || PART == "all") nutp();
    if (PART == "driver" || PART == "all") driver();
    if (PART == "wrench" || PART == "all") wrench();

    seat = lim ? "limiter" : (spc > 0 ? "standoff" : "washer");   // what the head bears on
    xtra = lim ? ",\"limiter\"" : (spc > 0 ? ",\"standoff\"" : "");
    v_pad = pad_w*pad_d*pad_t - PI*(bore_d/2)^2*pad_t + (wall_h > 0 ? wall_t*pad_d*wall_h : 0);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"pad\",\"plate\",\"washer\"", xtra, ",\"bolt\",\"nut\",\"driver\",\"wrench\"],",
        "\"bear\":[[\"bolt\",\"", spc > 0 ? "standoff" : "washer", "\"],",
        lim ? "[\"washer\",\"limiter\"],[\"limiter\",\"plate\"]," : (spc > 0 ? "[\"standoff\",\"washer\"],[\"washer\",\"pad\"]," : "[\"washer\",\"pad\"],"),
        "[\"pad\",\"plate\"],[\"nut\",\"plate\"],[\"bolt\",\"nut\"]],",
        "\"moves\":[\"driver\",\"wrench\",\"nut\",\"bolt\"],\"stays\":[\"pad\",\"plate\",\"washer\"", xtra, ",\"bolt\",\"nut\"],",
        "\"motion_windows\":{\"bolt_moves\":[0.7,1],\"bolt_stays\":[[0,0.7]],\"nut_moves\":[0.4,0.7],\"nut_stays\":[[0,0.4]]},",
        "\"print\":{\"pad\":\"+z\"},\"bought\":[\"plate\",\"washer\"", xtra, ",\"bolt\",\"nut\",\"driver\",\"wrench\"],",
        "\"clr\":", c, ",\"analytic\":{\"pad\":", v_pad, "}}"));
    if (EMIT) echo("DERIVED", str("kind=", kind, " row=F7-0", kind + 1,
        " clamp_path=", lim ? (lim_short < 0 ? "none_limiter_proud" : (lim_short > 0 ? "plastic_until_creep" : "metal")) : "plastic",
        " head_seat=", seat, " bore_d=", bore_d, " hole_d=", hole_d, " limiter_radial_clr=", lim ? c : 0,
        " lim_short=", lim_short, " washer_od=", w_od, " seat_area_mm2=", seat_area, " mpa_per_kn=", 1000/seat_area,
        " grip=", grip, " bolt=M6x", bolt_l, " proud=", bolt_l - grip - nut_h, " stretch_mm_per_kn=", stretch,
        " nut_h=", nut_h, " nut_drop=", nut_drop, " bolt_lift=", bolt_l + 6, " driver_access=", access,
        " pad_walls_0.4=", (pad_d - bore_d)/2/0.4, " wall_lines_0.4=", wall_t/0.4,
        " preload=unknown creep=unmeasured fit_verified=0"));
}
bolted_pad(EMIT=true, FACETS=$fn);
