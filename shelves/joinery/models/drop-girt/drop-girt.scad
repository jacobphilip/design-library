// A10-12 drop girt, braced frame (NLMA House Framing Details 1929, plate XII P): a girt let into a post's outer face. mm. 2026-10-19.
// Post along z, outer face at -y; the housing is a notch across the full post width (x), open on the outer face.
// Load: the joist (not printed, it only rests on top) bears -z on the girt; the girt's underside bears -z on the
// housing floor (z = SEAT). The housing roof and back wall only locate the girt; nothing resists it pulling out -y.
// From web/model.js: 1929 dressed sizes in inches at 4 mm/in: 6x6 post 5 5/8, 4x6 girt 3 5/8 x 5 5/8, 1 5/8 in
// embedment, post and girt 26 in long, floor 7 in up; CLR on floor, roof and back wall. Nails omitted, as the page.
// Every size is inches times SCALE; CLR does not scale. No library: cube() only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. TRAVEL = 2 girt widths is the page's explode distance.
// CNC "1", one setup: post outer face up, one through dado across it (open at both sides, so no vertical inside
// corner and nothing for a dogbone to relieve: DOGBONE has no effect here). Girt: a plain profile, no inside corner.
// Print (PETG): post on its inside face (+y on the bed, print "-y") with the housing open upward, so floor, roof and
// back wall need no support. Girt on a broad face (print "-y"). Watch elephant foot on the post's bed edges and
// keep the housing floor flat; it is the bearing face. The coupon proves the drop-in fit and the seat, not a load.
SCALE = 4;           // mm per inch (page 1:4 at 4 mm/in; -D SCALE=25.4 is full size)
POST = 5.625*SCALE;  // mm square post section (6x6 dressed, 5 5/8 in)
GIRT_W = 3.625*SCALE; // mm girt thickness, y (4x6 dressed, 3 5/8 in)
GIRT_H = 5.625*SCALE; // mm girt depth, z (5 5/8 in)
EMBED = 1.625*SCALE; // mm girt let into the post, y (page 1 5/8 in)
POST_H = 26*SCALE;   // mm post height (page 26 in)
GIRT_L = 26*SCALE;   // mm girt length, x (page 26 in)
SEAT = 7*SCALE;      // mm housing floor above the post foot (page 7 in)
CLR = 0.20;          // mm per face on housing floor, roof and back wall, UNVERIFIED
TRAVEL = 2*GIRT_W;   // mm girt withdrawal along -y at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // no vertical inside corner in this joint, so nothing changes either way
PART = "all";        // post | girt | all | none
POSE = 0;            // 0 = girt seated on the housing floor, 1 = withdrawn TRAVEL out through the outer face
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module drop_girt(post=POST, girt_w=GIRT_W, girt_h=GIRT_H, embed=EMBED, post_h=POST_H, girt_l=GIRT_L,
        seat=SEAT, clr=CLR, travel=TRAVEL, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = post;  a = seat;  b = seat + girt_h + 2*clr;   // housing floor and roof
    back = -s/2 + embed;               // girt's back face
    wall_y = back + clr;               // housing back wall
    front = back - girt_w;             // girt's outer face
    wall = s/2 - wall_y;               // post left behind the housing
    proj = girt_w - embed;             // girt standing proud of the post's outer face
    out = travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(embed > 0 && embed < girt_w, "the girt must be let in and project");
    assert(wall >= 1.2, "post behind the housing is under three 0.4 mm lines");
    assert(a >= 1.2 && post_h - b >= 1.2, "housing runs off the post");
    assert(girt_l > s, "girt shorter than the post is wide");
    assert(travel >= embed + clr, "TRAVEL does not clear the housing");

    module postp() difference() {
        translate([-s/2, -s/2, 0]) cube([s, s, post_h]);
        translate([-s/2 - EPS, -s/2 - EPS, a]) cube([s + 2*EPS, wall_y + s/2 + EPS, b - a]);
    }
    module girt() translate([0, -out, 0])
        translate([-girt_l/2, front, a + clr]) cube([girt_l, girt_w, girt_h]);
    if (PART == "post" || PART == "all") postp();
    if (PART == "girt" || PART == "all") girt();

    v_post = s*s*post_h - s*(wall_y + s/2)*(b - a);
    v_girt = girt_l*girt_w*girt_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"girt\"],\"bear\":[[\"girt\",\"post\"]],",
        "\"moves\":[\"girt\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"-y\",\"girt\":\"-y\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"post\":", v_post, ",\"girt\":", v_girt, "}}"));
    if (EMIT) echo("DERIVED", str("post=", s, " girt=", girt_w, "x", girt_h,
        " housing=", b - a, "x", wall_y + s/2, " embed=", embed, " floor_bearing=", embed, "x", s,
        " post_behind_housing=", wall, " girt_proud=", proj, " floor_z=", a, " withdraw=", out, " of ", travel,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
drop_girt(EMIT=true);
