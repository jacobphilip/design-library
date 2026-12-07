// A1-05 / A2-12 / A5-10 stopped sliding dovetail: the floating bed's 14 deg rail joint as a coupon. mm. 2026-10-20.
// Frame (web/model.js): post face x=0, socket cut +x into it; post y across, z up. The rail runs -x, its tail drops -z
// into the socket from the OPEN top and stands CLR above the socket floor (the stop); the socket is blind at its back.
// Load: withdrawal -x bears on the two 14 deg flanks (the horns hold them); the rail's weight -z bears on the floor.
// Nothing resists lift +z: that is the entry. Seed (page): bed v2 3/4 in deep, 5 1/4 in tall, 1 1/2 in horns at 1:4.
// CHOSEN by the page, not measured: 20 x 40 stock, 60 mm members, 10 mm neck, 12 mm stop; here all scale with SCALE.
// No library: cube(), polygon(), cylinder() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (flanks, normal
// to the face; back; floor; rail shoulder). CNC "2", BIT_D does not scale:
//   setup 1, post on its back face (x=STOCK down): straight bit roughs the socket from the top end, the 14 deg
//   dovetail bit runs the flanks down to the stop, and BIT_D plunges along x at the two floor corners (dogbones,
//   centred in the cut-away at the deepest section, plunged to CLR/2 short of the back). The dovetail bit's own
//   half-round end between the bones is not modelled: squaring it is UNVERIFIED for a given bit (pare it if it remains).
//   1/8 in bit: 1/4 in floor bones bite 2.2 mm into each horn flank at the mouth; 1/8 in bites 1.7 (bone_mouth_bite).
//   setup 2, rail end held upright: straight bit cuts the shoulders round the tail, the dovetail bit its flanks.
// Print (PETG): post standing (+z), socket opening up, flanks vertical walls. Rail on its far end (+x), tail on top,
// flanks overhang 14 deg; layers cross the tail neck, so it is a fit coupon, not a strength test. Clear the seam.
SCALE = 0.25;        // ratio to the bed; coupon 1:4 (-D SCALE=1 is the full-size bed joint)
DEPTH_IN = 0.75;     // in, dovetail depth (bed v2 seed)
HEIGHT_IN = 5.25;    // in, dovetail height (bed v2 seed)
HORN_IN = 1.5;       // in, near horn beside the socket (bed v2 seed)
ANGLE = 14;          // deg, dovetail flank angle (bed v2 seed)
STOCK = 80*SCALE;    // mm post thickness (x) and rail width (y); page coupon 20
WIDTH = 160*SCALE;   // mm post breadth (y) and rail height (z); page coupon 40
MEMBER = 240*SCALE;  // mm post height and rail length; page coupon 60
NECK = 40*SCALE;     // mm tail width at the post face; page coupon 10
STOP = 48*SCALE;     // mm solid post below the socket floor; page coupon 12
CLR = 0.20;          // mm clearance per face, UNVERIFIED; does not scale
BIT_D = 3.175;       // mm straight router bit for the dogbones (1/8 in, see header); does not scale
DOGBONE = true;      // true: dogbone the two floor corners; false: square hand-cut stop
PART = "all";        // post | rail | all | none
POSE = 0;            // 0 = rail seated on the stop; 1 = lifted clear of the open top
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local.
module stopped_sliding_dovetail(scale=SCALE, depth_in=DEPTH_IN, height_in=HEIGHT_IN, horn_in=HORN_IN, angle=ANGLE,
        stock=STOCK, width=WIDTH, member=MEMBER, neck=NECK, stop=STOP, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  k = 25.4*scale;
    depth = depth_in*k;  height = height_in*k;  horn = horn_in*k;
    sl = tan(angle);  sec = sqrt(1 + sl*sl);  off = c*sec;          // flank offset in y for a normal gap of c
    head = neck + 2*depth*sl;  back = depth + c;
    cy = -width/2 + horn + head/2 + off + c*sl;                      // socket centre: the near horn is the seed's
    far_horn = width - (head + 2*off + 2*c*sl) - horn;
    z0 = stop + c;  z1 = z0 + height;  rail_z = (z0 + z1 - width)/2; // tail on the floor; rail centred on the tail
    hw = function(x) neck/2 + x*sl;                                   // tail half-width at depth x
    rise = POSE*(member - z0 + stock/2);                              // lift: tail bottom clears the top by stock/2
    r = bit_d/2;  d = (r - 0.05)/sqrt(2);                             // bone centre: in the cut-away, edge 0.05 past the corner
    bone = dogbone ? d + sqrt(r*r - d*d) : 0;                         // flank and floor each lose this from the corner
    sock_y = hw(back) + off;                                          // socket half-width at its back
    wall = min(stock - back, horn, far_horn, stop - (dogbone ? r - d : 0), (width - height)/2);
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 1.2, "a wall, horn, stop or rail shoulder is under three 0.4 mm lines");
    assert(z1 < member, "the tail stands above the post");
    assert(rail_z >= 0, "the rail runs below the post foot");
    assert(!dogbone || min(horn, far_horn) - (r - d) >= 1.2, "a dogbone leaves a horn under 1.2 mm");

    tail = [[-c - 1, cy - hw(-c - 1)], [depth, cy - hw(depth)], [depth, cy + hw(depth)], [-c - 1, cy + hw(-c - 1)]];  // 1 mm into the rail body
    sock = [[-EPS, cy - hw(-EPS) - off], [back, cy - hw(back) - off], [back, cy + hw(back) + off], [-EPS, cy + hw(-EPS) + off]];  // EPS past the face: no coplanar mouth

    module post() difference() {
        translate([0, -width/2, 0]) cube([stock, width, member]);
        translate([0, 0, stop]) linear_extrude(member - stop + EPS) polygon(sock);
        // each bone plunges to CLR/2 short of the back: past the tail's end (CLR off the back), and a bone end flush
        // with the back exports not watertight
        if (dogbone) for (s = [-1, 1])
            translate([back - c/2, cy + s*(sock_y - d), stop + d]) rotate([0, -90, 0]) cylinder(r=r, h=back + EPS, $fn=48);
    }
    module rail() {
        translate([depth - member, cy - stock/2, rail_z]) cube([member - depth - c, stock, width]);
        translate([0, 0, z0]) linear_extrude(height) polygon(tail);
    }

    if (PART == "post" || PART == "all") post();
    if (PART == "rail" || PART == "all") translate([0, 0, rise]) rail();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"rail\"],\"bear\":[[\"post\",\"rail\"]],",
        "\"moves\":[\"rail\"],\"stays\":[\"post\"],\"print\":{\"post\":\"+z\",\"rail\":\"+x\"},\"bought\":[],",
        "\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("scale=", scale, " depth=", depth, " height=", height, " neck=", neck, " head=", head,
        " socket_mouth=", 2*(hw(0) + off), " socket_back=", 2*sock_y, " flank_gap_normal=", c,
        " back_gap=", back - depth, " floor_gap=", z0 - stop, " shoulder_gap=", c,
        " near_horn=", horn, " far_horn=", far_horn, " blind_back=", stock - back, " rail_shoulder_z=", (width - height)/2,
        " entry_above_tail=", member - z1, " lift=", rise, " bone_bite=", bone,
        " bone_mouth_bite=", dogbone ? hw(back) - hw(0) + r - d : 0, " min_wall=", wall,
        " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
stopped_sliding_dovetail(EMIT=true);
