// F3-05 / F5-09 cross-dowel barrel nut — SOLID-SPEC. mm. 2026-10-19. A printed block with a Ø12 cross-bore on X and
// an M6 bolt bore on Z that meet, for a bought M6 barrel nut and connecting bolt (the Häfele / bed-bolt family).
// Load: tension +Z along the bolt. The head bears down on the block's top face (z=H); the barrel is pulled up onto
// the cross-bore's crown, so the 5.8 mm crown above the bore carries it, in shear, and is where the print splits.
// Wraps BOSL2 screw_info() for the ISO 4762 M6 head (Ø10 x 6, 5 AF, 3 deep: the page's numbers). Bores are plain.
// Geometry and the Service stroke are web/model.js's (barrel 12 x 18, block 26 x 22, cross-bore centre z=10, bolt
// hole Ø6.5, slot 2.4 x 2). Departures: a whole block, 20 deep (the page draws the +Y half, D=10); no port cap or
// drivers (one printed part). CHOSEN: the bolt is the ISO 4762 stock length whose tip stops MIN_TIP above the
// barrel's underside (M6x16); the page's derived 17.8 is not a stock length. No threads drawn.
// MEASURED: nothing. CLR 0.20 per face on the cross-bore is UNVERIFIED; switch to slop_measured("PETG", 0.4,
// "round") once the slop coupon is read. Barrel and bolt are bought envelopes, the barrel DRAW_CLR under nominal.
// The page's `offset` is not modelled: the barrel slides on X to meet the bolt, so only the bores' Y offset could
// miss, and a printed block has none. Torque and pull-out are unknown; neither part is in inventory.
// Print (PETG): the block on its -X face (+x), barrel axis vertical, as the page and INDEX advise: the cross-bore is
// a clean vertical hole and nothing bridges; the Ø6.5 bolt bore then lies horizontal (a small arch). Watch elephant
// foot at the cross-bore's bed-side mouth; the barrel must slide in by hand. Rear walls 3.8 = 9.5 lines at 0.4.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
BARREL_D = 12;       // mm cross-dowel barrel diameter (bought)
BARREL_L = 18;       // mm barrel length
SLOT_W = 2.4;        // mm barrel end slot width (y), on the +X end
SLOT_D = 2;          // mm barrel end slot depth (x)
BOLT = "M6";         // ISO thread of the connecting bolt and the barrel's cross thread
HOLE_D = 6.5;        // mm bolt clearance bore through the crown (the page's hole 3.25 radius)
CLR = 0.20;          // mm cross-bore clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
W = 26;              // mm block along x (the cross-bore's length)
D = 20;              // mm block along y (the page's half-section D=10, doubled)
H = 22;              // mm block along z (the bolt's axis)
ZC = 10;             // mm cross-bore centre above the block's underside
MIN_TIP = 1;         // mm bolt tip kept above the barrel's underside, chosen
BOLT_TRAVEL = 38;    // mm bolt backs out at POSE .5 (the page's travel)
CLOCK = 25;          // deg barrel clocks about X before it leaves (the page's clock_angle)
NUT_TRAVEL = 32;     // mm barrel extracts +X at POSE 1 (the page's nut_travel)
PART = "all";        // block | bolt | barrel | all | none
POSE = 0;            // Service: 0 tight; 0-.5 bolt backs out; .5-.6 barrel clocks; .6-1 barrel extracts +X
$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cross_dowel_barrel_nut(barrel_d=BARREL_D, barrel_l=BARREL_L, slot_w=SLOT_W, slot_d=SLOT_D, bolt=BOLT,
        hole_d=HOLE_D, clr=CLR, draw_clr=DRAW_CLR, w=W, d=D, h=H, zc=ZC, min_tip=MIN_TIP,
        bolt_travel=BOLT_TRAVEL, clock=CLOCK, nut_travel=NUT_TRAVEL, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    r = barrel_d/2;  port = r + clr;
    reach = h - zc + r - min_tip;   // longest bolt whose tip stays MIN_TIP above the barrel's underside
    bolt_l = [for (l = [30, 25, 20, 16, 12, 10, 8]) if (l <= reach) l][0];   // ISO 4762 stock lengths
    scr = screw_info(str(bolt, ",", bolt_l), head="socket", drive="hex");
    bd = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    key = struct_val(scr, "drive_size");  socket_d = struct_val(scr, "drive_depth");
    tip = h - bolt_l;
    engage = zc + r - tip;          // thread engaged through the barrel, along the bolt
    crown = h - zc - port;  floor_t = zc - port;  rear = d/2 - port;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    lift = bolt_travel*win(0, 0.5);  turn = clock*win(0.5, 0.6);  nx = nut_travel*win(0.6, 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(!is_undef(bolt_l), "no stock bolt is short enough");
    assert(engage >= bd, "bolt engages under one diameter of the barrel's thread");
    assert(min(crown, floor_t, rear) >= 1.2, "a wall round the cross-bore is under three 0.4 mm lines");
    assert(barrel_l <= w, "barrel longer than the block");
    assert(hole_d > bd && hole_d < barrel_d, "bolt bore must clear the bolt and land on the barrel");
    assert(nut_travel > (w + barrel_l)/2, "barrel never leaves the block");

    module block() difference() {
        translate([-w/2, -d/2, 0]) cube([w, d, h]);
        translate([-w/2 - 0.01, 0, zc]) rotate([0, 90, 0]) cylinder(r=port, h=w + 0.02);
        translate([0, 0, zc]) cylinder(d=hole_d, h=h - zc + 0.01);
    }
    module boltp() up(lift) difference() {
        union() {
            up(h) cylinder(d=head_d, h=head_h);
            up(tip) cylinder(d=bd, h=bolt_l + 0.01);
        }
        up(h + head_h - socket_d) linear_sweep(hexagon(id=key), height=socket_d + 0.01);
    }
    module barrel() translate([nx, 0, zc]) rotate([turn, 0, 0]) difference() {
        rotate([0, 90, 0]) cylinder(r=r - draw_clr, h=barrel_l, center=true);
        cylinder(d=bd + 2*draw_clr, h=barrel_d + 1, center=true);   // the cross thread's envelope
        translate([barrel_l/2 - slot_d, -slot_w/2, -r - 0.5]) cube([slot_d + 0.01, slot_w, barrel_d + 1]);
    }
    if (PART == "block" || PART == "all") block();
    if (PART == "bolt" || PART == "all") boltp();
    if (PART == "barrel" || PART == "all") barrel();

    // Analytic block volume: box, less the cross-bore, less the bolt bore above z=zc outside the cross-bore
    // (the bore's floor is the cross-bore's surface, z-zc = sqrt(port^2-y^2), integrated over the hole's disc).
    a = hole_d/2;  n = 400;  dy = 2*a/n;
    inside = sum([for (i = [0:n-1]) let(y = -a + (i + 0.5)*dy) 2*sqrt(a*a - y*y)*sqrt(port*port - y*y)*dy]);
    v_block = w*d*h - PI*port*port*w - (PI*a*a*(h - zc) - inside);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"block\",\"bolt\",\"barrel\"],",
        "\"bear\":[[\"bolt\",\"block\"],[\"barrel\",\"block\"],[\"bolt\",\"barrel\"]],",
        "\"moves\":[\"bolt\",\"barrel\"],\"stays\":[\"block\",\"bolt\",\"barrel\"],",
        "\"motion_windows\":{\"bolt_moves\":[0,0.5],\"bolt_stays\":[[0.5,1]],",
        "\"barrel_moves\":[0.5,1],\"barrel_stays\":[[0,0.5]]},",
        "\"print\":{\"block\":\"+x\"},\"bought\":[\"bolt\",\"barrel\"],\"clr\":", clr, ",",
        "\"analytic\":{\"block\":", v_block, "}}"));
    if (EMIT) echo("DERIVED", str("bolt=ISO4762 ", bolt, "x", bolt_l, " head_d=", head_d, " head_h=", head_h,
        " key_af=", key, " cross_bore_d=", 2*port, " barrel_drawn_d=", barrel_d - 2*draw_clr,
        " radial_gap=", port - (r - draw_clr), " clr_per_face=", clr, " hole_d=", hole_d,
        " bolt_tip_z=", tip, " tip_above_barrel_bottom=", tip - (zc - r), " engagement=", engage,
        " crown=", crown, " crown_lines_0.4=", crown/0.4, " floor=", floor_t, " rear=", rear,
        " rear_lines_0.4=", rear/0.4, " bolt_lift=", lift, " clock_deg=", turn, " barrel_out=", nx,
        " fit_verified=0 strength_known=0"));
}
cross_dowel_barrel_nut(EMIT=true, FACETS=$fn);
