// A5-17 captive hex-nut pocket — SOLID-SPEC. mm. 2026-10-19. A real ISO 4032 M5 nut in a printed boss, open on +Z.
// Load: tension along the bolt. The ISO 4762 head bears up on the sleeve's end face (z=-SLEEVE_L); the nut bears
// down on the pocket floor (z=floor). Torque is taken on the pocket's hex flats at CLR per face.
// Wraps BOSL2: nut_info()/screw_info() for the ISO sizes, nut_trap_inline() for the pocket. The bore is a plain
// Ø5.40 (bolt + 2*CLR, the page's and the grade's figure), not BOSL2's Ø5.5 ISO 273 hole.
// Boss 20 square x 12, sleeve 8 long with 2.4 wall: web/model.js. Departure: the page's 10 AF teaching nut is the
// real M5 (8 AF x 4.7), and the bolt comes up from under the sleeve, so the joint clamps. CHOSEN here: the bolt is the
// ISO 4762 stock length that clears the nut; the two LAYER-thick bridging steps over the pocket floor.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's figure); nut and bolt are bought envelopes drawn
// DRAW_CLR under where they seat. No threads drawn. Torque and pull-out are unknown.
// In use the sleeve locates in a Ø10.2 hole in the clamped member and the head bears on that member instead.
// Printing: PETG, boss pocket-face down ("-z": the boss top on the bed, sleeve up), no supports. The pocket floor
// is printed over the open hex by the two-layer bridging trick (a Ø-wide slot, then a Ø square, then the round
// bore), so every bridge has both ends on a wall; clear any strings from the bore. Slice at LAYER height.
// The nut bears on two 1.5 mm strips of the first bridged layer plus the floor beyond the square; watch it creep.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
SIZE = "M5";        // ISO thread, from BOSL2's tables (M5 nut: 8 AF x 4.7)
CLR = 0.20;         // mm clearance per face: pocket flats, bore radius, nut floor gap, top recess, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
WIDTH = 20;         // mm square boss side
HEIGHT = 12;        // mm boss height (bottom face z=0, pocket face z=HEIGHT)
SLEEVE_L = 8;       // mm integral guide sleeve below the boss
SLEEVE_WALL = 2.4;  // mm sleeve wall around the bore
LAYER = 0.2;        // mm slicer layer height; each bridging step is one layer
PART = "all";       // boss | nut | bolt | all | none
POSE = 0;           // 0 assembled and tight; 0-.6 bolt backs out down; .6-1 nut lifts out of the pocket
$fn = 64;

module captive_nut_pocket(size=SIZE, clr=CLR, draw_clr=DRAW_CLR, width=WIDTH, height=HEIGHT, sleeve_l=SLEEVE_L,
        sleeve_wall=SLEEVE_WALL, layer=LAYER, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    nut = nut_info(size);  scr = screw_info(str(size, ",10"), head="socket", drive="hex");
    af = struct_val(nut, "width");  nut_h = struct_val(nut, "thickness");
    d = struct_val(scr, "diameter");  head_d = struct_val(scr, "head_size");  head_h = struct_val(scr, "head_height");
    key = struct_val(scr, "drive_size");  socket_d = struct_val(scr, "drive_depth");
    afp = af + 2*clr;  bore = d + 2*clr;  sleeve_r = bore/2 + sleeve_wall;
    floor_z = height - nut_h - 2*clr;            // pocket floor; nut top sits CLR under the boss face
    nut_z = floor_z + draw_clr;  head_top = -sleeve_l - draw_clr;
    need = nut_z + nut_h - head_top;             // grip from head underside through the nut's top face
    bolt_l = [for (l = [10, 12, 16, 20, 25, 30, 35, 40]) if (l >= need) l][0];   // ISO 4762 stock length
    proud = bolt_l - need;                       // bolt end above the nut's top face
    corner_wall = width/2 - afp/sqrt(3);  nut_wall = afp/2 - bore/2;
    travel = bolt_l + head_h + 2;  lift = nut_h + 2*clr + 4;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    drop = travel*win(0, 0.6);  nut_up = lift*win(0.6, 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(floor_z - 2*layer >= 2, "pocket floor under 2 mm");
    assert(corner_wall >= 2, "boss wall at the hex corners under 2 mm");
    assert(head_top + bolt_l <= height, "the stock bolt stands above the boss face");
    assert(head_d/2 <= sleeve_r, "the head overhangs the sleeve end");
    assert(bore <= afp, "bore wider than the pocket");

    module boss() difference() {
        union() {
            cuboid([width, width, height], anchor=BOTTOM);
            down(sleeve_l) cyl(r=sleeve_r, h=sleeve_l + 0.01, anchor=BOTTOM);
        }
        up(floor_z) nut_trap_inline(height - floor_z + 0.01, size, anchor=BOTTOM, $slop=clr);
        // bridging steps, printed pocket-down: a bore-wide slot flat to flat, then a bore square, then the round bore
        up(floor_z - layer) intersection() {
            nut_trap_inline(layer + 0.01, size, anchor=BOTTOM, $slop=clr);
            cuboid([bore, 2*width, layer + 0.01], anchor=BOTTOM);
        }
        up(floor_z - 2*layer) cuboid([bore, bore, layer + 0.02], anchor=BOTTOM);
        down(sleeve_l + 0.01) cyl(d=bore, h=sleeve_l + floor_z + 0.02, anchor=BOTTOM);
    }
    module bolt() down(drop) difference() {
        union() {
            up(head_top - head_h) cyl(d=head_d, h=head_h, anchor=BOTTOM);
            up(head_top - 0.01) cyl(d=d, h=bolt_l + 0.01, anchor=BOTTOM);
        }
        up(head_top - head_h - 0.01) linear_sweep(hexagon(id=key), height=socket_d + 0.01);
    }
    module nutp() up(nut_z + nut_up) difference() {
        linear_sweep(hexagon(id=af - 2*draw_clr), height=nut_h);
        down(0.01) cyl(d=d + 2*draw_clr, h=nut_h + 0.02, anchor=BOTTOM);
    }
    if (PART == "boss" || PART == "all") boss();
    if (PART == "nut" || PART == "all") nutp();
    if (PART == "bolt" || PART == "all") bolt();

    hex = function(s) sqrt(3)/2*s*s;   // area of a hexagon across flats s
    v_boss = width*width*height - hex(afp)*(height - floor_z) - bore*afp*layer - bore*bore*layer
        - PI*(bore/2)^2*(floor_z - 2*layer) + PI*(sleeve_r^2 - (bore/2)^2)*sleeve_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"boss\",\"nut\",\"bolt\"],",
        "\"bear\":[[\"nut\",\"boss\"],[\"bolt\",\"boss\"],[\"bolt\",\"nut\"]],",
        "\"moves\":[\"bolt\",\"nut\"],\"stays\":[\"boss\"],",
        "\"print\":{\"boss\":\"-z\"},\"bought\":[\"nut\",\"bolt\"],\"clr\":", clr, ",",
        "\"analytic\":{\"boss\":", v_boss, "}}"));
    if (EMIT) echo("DERIVED", str("size=", size, " nut_af=", af, " nut_h=", nut_h, " pocket_af=", afp,
        " nut_drawn_af=", af - 2*draw_clr, " clr_per_face=", clr, " bore_d=", bore, " sleeve_od=", 2*sleeve_r,
        " floor=", floor_z, " top_recess=", height - (nut_z + nut_h), " corner_wall=", corner_wall,
        " nut_wall=", nut_wall, " hex_bearing_mm2=", sqrt(3)*af*nut_h, " bolt=ISO4762 ", size, "x", bolt_l,
        " grip=", need, " bolt_proud=", proud, " bolt_backout=", travel, " nut_lift=", lift, " fit_verified=0"));
}
captive_nut_pocket(EMIT=true, FACETS=$fn);
