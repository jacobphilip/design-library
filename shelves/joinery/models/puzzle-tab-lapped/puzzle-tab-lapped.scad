// A5-01 jigsaw / puzzle tab, lapped: two tiles, a round tab over an under-lap. mm. 2026-10-19.
// Seed: the cooling pad's pz_tab_2d (head 14, neck 8, centre 5, root fillet 1.4, root 3, lap 6 x 1.6), scaled
// 1.25x so the leaf is 2 mm; proportions and stock are web/model.js's (20 x 40 tiles, 60 mm, 105 assembled).
// Load: in-plane tension along x is carried by the head's seam-facing flanks on the socket's lips; tile B
// pressed down bears on the top face of tile A's leaf. Nothing resists +z: B lifts straight out (POSE).
// Socket = offset(r=CLR) of the same tab outline, ROUND never delta. No library: cube/polygon only.
// CHOICES (not model.js): the tab runs the full tile height and the leaf sits on the bed, so the rebate is
// LEAF + CLR. model.js stops the tab at the rebate and floats the leaf CLR off the bed, which leaves both
// as ledges in mid-air (Gate 7); under the tab's footprint tile B has no material, so filling it costs nothing.
// MEASURED: nothing. CLR 0.20 per face is the cooling pad's number, UNVERIFIED on this coupon.
// Print (PETG): tile A as modelled (+z), bottom and leaf on the bed. Tile B upside down (-z), its broad top on
// the bed, so the rebate opens upward instead of hanging. Watch neck fracture across layers, elephant foot
// on the leaf and inside the socket's first layer (it narrows the fit), and the knife lips at the socket mouth.
STOCK = 20;          // mm tile thickness (z)
WIDTH = 40;          // mm tile breadth (y)
MEMBER = 60;         // mm length of each tile, tab or socket included (x)
SCALE = 1.25;        // seed feature scale (model.js; 1 gives the pad's 1.6 mm leaf)
SEED_HEAD = 14;      // mm head diameter before scale
SEED_NECK = 8;       // mm nominal neck width before scale
SEED_CENTER = 5;     // mm head centre past the seam before scale
SEED_FILLET = 1.4;   // mm neck root fillet radius before scale
SEED_ROOT = 3;       // mm neck root behind the seam before scale
SEED_LAP = 6;        // mm lap length past the seam before scale
SEED_LEAF = 1.6;     // mm lap leaf thickness before scale
CLR = 0.20;          // mm clearance per face, UNVERIFIED
LIFT = 28;           // mm tile B lift at POSE 1 (model.js explode)
PART = "all";        // tile_a | tile_b | all | none
POSE = 0;            // 0 assembled, 1 tile B lifted LIFT in +z

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module puzzle_tab_2d(head, neck, center, fillet, root) {
    // The tab outline in the seam frame: seam at x=0, tile A behind it (x<0), tab pointing +x.
    translate([-root, -neck/2]) square([root + center, neck]);
    translate([center, 0]) circle(d=head, $fn=64);
    for (s = [-1, 1]) scale([1, s])
        polygon(concat([[0, neck/2]], [for (j = [0:8]) let(t = -90 - j*90/8)
            [fillet + fillet*cos(t), neck/2 + fillet + fillet*sin(t)]]));
}

module puzzle_tab_lapped(stock=STOCK, width=WIDTH, member=MEMBER, scl=SCALE, seed_head=SEED_HEAD,
        seed_neck=SEED_NECK, seed_center=SEED_CENTER, seed_fillet=SEED_FILLET, seed_root=SEED_ROOT,
        seed_lap=SEED_LAP, seed_leaf=SEED_LEAF, clr=CLR, lift=LIFT, PART=PART, POSE=POSE, EMIT=false) {
    head = seed_head*scl;  neck = seed_neck*scl;  center = seed_center*scl;  fillet = seed_fillet*scl;
    root = seed_root*scl;  lap = seed_lap*scl;  leaf = seed_leaf*scl;
    depth = center + head/2;                    // tab tip past the seam
    rebate = leaf + clr;                        // tile B's underside over the leaf
    left = depth - member;                      // tile A's far end
    mouth = 2*sqrt(head*head/4 - center*center);    // head circle's width at the seam
    lip = (head - mouth)/2 - clr;               // in-plane undercut per side, after clearance
    socket = head + 2*clr;
    wall = min(leaf, (width - socket)/2, stock - rebate, member - depth - clr);
    assert(POSE >= 0 && POSE <= 1);
    assert(head > neck && center > 0 && center < head/2, "head must be wider than the neck and cross the seam");
    assert(root > clr && lap < depth, "root or lap out of range");
    assert(lip > 0.4, "head barely wider than the mouth: no in-plane lock");
    assert(wall >= 1.2, "a wall is under three 0.4 mm lines");

    module tab() puzzle_tab_2d(head, neck, center, fillet, root);
    module tile_a() union() {
        translate([left, -width/2, 0]) cube([-clr - left, width, stock]);   // body, shoulder at x=-clr
        translate([left, -width/2, 0]) cube([lap - left, width, leaf]);     // under-lap leaf, on the bed
        linear_extrude(stock) tab();
    }
    module tile_b() translate([0, 0, lift*POSE]) difference() {
        union() {
            translate([0, -width/2, rebate]) cube([member, width, stock - rebate]);   // over the leaf
            translate([lap + clr, -width/2, 0]) cube([member - lap - clr, width, stock]);
        }
        translate([0, 0, -1]) linear_extrude(stock + 2) offset(r=clr, $fn=32) tab();
    }
    if (PART == "tile_a" || PART == "all") tile_a();
    if (PART == "tile_b" || PART == "all") tile_b();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tile_a\",\"tile_b\"],\"bear\":[[\"tile_a\",\"tile_b\"]],",
        "\"moves\":[\"tile_b\"],\"stays\":[\"tile_a\"],\"print\":{\"tile_a\":\"+z\",\"tile_b\":\"-z\"},",
        "\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", clr, " head=", head, " socket=", socket, " neck_nominal=", neck,
        " mouth_at_seam=", mouth, " lip_per_side=", lip, " depth=", depth, " lap=", lap, " leaf=", leaf,
        " rebate=", rebate, " seam_gap=", clr, " lap_end_gap=", clr, " lap_top_gap=", clr, " min_wall=", wall,
        " assembled_length=", member*2 - depth, " lift=", lift*POSE, " fit_verified=0"));
}
puzzle_tab_lapped(EMIT=true);
