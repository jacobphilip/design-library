// A3-24 下げ鎌 sage-kama, hanging gooseneck: a beam hung on the side of a post. mm. 2026-10-19.
// Frame (web/model.js): post face at x=0 with the post in +x, beam running -x, both tops at z=POST_H.
// Load: the beam's weight bears -z through the kama underside onto the pocket floor. Pull-off (-x) is
// stopped by the head's shoulders on the post's wings (14 mm head behind an 8.4 mm neck slot). Open +z: no uplift.
// No library: cube(), square() and circle() only, so the file evaluates fast and can run live.
// From web/model.js: stock 20, post 4s, beam 3.5s, neck 0.4s x 0.4s, head 0.7s x 0.3s, floor 0.75s down, clr .2.
// CHOSEN here: model.js leaves the shoulder and the beam's end face at 0 gap; here each gets CLR, taken from the
// post's wing (7.6 mm, not 8), so every fitted face sits CLR apart. LIFT = 1.8*STOCK is the page's explode.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED: neck and head flanks, shoulder, tip, end face, floor.
// CNC "2", four setups. Post: (1) end held upright, bit along z, the T pocket to the floor, four dogbones.
// Beam: (2) bottom face up, the step under the kama; (3) and (4) each side face up, the neck notch and the head
// flank. The beam's inside corners lie across the bit there, so its end leaves them square: no dogbone.
// ⚠ At STOCK 20 a 6.35 bit's dogbones scallop the post's 3 mm shoulders: the catch bears at the head's corners
// (pull_play in DERIVED). -D STOCK=88.9 is a 4x4 and clears it; DOGBONE=false is the chiselled pocket.
// Print (PETG): post standing (+z), pocket up, dogbones vertical holes. Beam upside down (-z), its top face on
// the bed, so the kama and its flanks are walls. Watch the neck: layers run across it, and neck shear is the failure.
STOCK = 20;          // mm square section of post and beam; every length below follows it (-D STOCK=88.9 is a 4x4)
POST_H = 4*STOCK;    // mm post height
BEAM_L = 3.5*STOCK;  // mm beam body length, not counting the kama
NECK_W = 0.4*STOCK;  // mm neck width (y)
NECK_L = 0.4*STOCK;  // mm neck length (x), beam end face to head shoulder
HEAD_W = 0.7*STOCK;  // mm head width (y), the catch
HEAD_L = 0.3*STOCK;  // mm head length (x)
DEPTH = 0.75*STOCK;  // mm pocket depth from the post top; floor sits 0.25*STOCK above the beam's underside
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
LIFT = 1.8*STOCK;    // mm beam lift at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // true: dogbone the pocket's four inside corners; false: square, chiselled
PART = "all";        // post | beam | all | none
POSE = 0;            // 0 = beam hung, neck on the floor; 1 = lifted LIFT straight up out of the pocket
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module sage_kama(stock=STOCK, post_h=POST_H, beam_l=BEAM_L, neck_w=NECK_W, neck_l=NECK_L, head_w=HEAD_W,
        head_l=HEAD_L, depth=DEPTH, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  s = stock;
    floor_z = post_h - depth;                    // pocket floor
    zk = floor_z + c;                            // kama underside at rest
    beam_z = post_h - s;                         // beam underside
    nf = neck_w + 2*c;  hf = head_w + 2*c;       // neck slot and head slot widths
    xa = neck_l - 2*c;                           // post shoulder (wing's inner face)
    xb = neck_l + head_l;                        // head slot back
    xs = neck_l - c;                             // beam's head shoulder
    xt = xs + head_l;                            // beam's tip
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);        // dogbone: centre in the cut-away on the bisector, edge 0.05 past
    pen = r - k;                                 // how far a dogbone eats into each wall
    rem_head = (s - hf)/2;  back = s - xb;
    // Pull-off play: the shoulder gap, plus the dogbone's scallop in the wing at the head's corner (y = head_w/2)
    // when the dogbone's chord leaves no flat wing face for the head shoulder to meet.
    flat = dogbone ? (hf/2 - k - sqrt(r*r - k*k)) - nf/2 : (hf - nf)/2;    // flat wing face along y
    dy = head_w/2 - (hf/2 - k);
    scallop = flat > 0.5 || abs(dy) >= r ? 0 : max(0, sqrt(r*r - dy*dy) - k);
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(neck_w < head_w && hf < s - 2.4, "head must be wider than the neck and leave two 1.2 mm walls");
    assert(floor_z > beam_z && floor_z > 0, "floor must sit inside the post and above the beam's underside");
    assert(xa > 1.2 && back >= 1.2, "post wing or back wall under three 0.4 mm lines");
    assert(!dogbone || rem_head - pen >= 1.2, "dogbones leave the head wall under three 0.4 mm lines");
    assert(min(nf, hf, xb - xa, neck_l) >= bit_d, "a slot or notch is narrower than the bit");

    module pocket2d() union() {
        translate([-1, -nf/2]) square([xa + 1 + 1, nf]);        // neck slot, open at the face, 1 mm into the head slot
        translate([xa, -hf/2]) square([xb - xa, hf]);           // head slot
        if (dogbone) for (sy = [-1, 1]) {
            translate([xa + k, sy*(hf/2 - k)]) circle(r=r, $fn=48);
            translate([xb - k, sy*(hf/2 - k)]) circle(r=r, $fn=48);
        }
    }
    module post() difference() {
        translate([0, -s/2, 0]) cube([s, s, post_h]);
        translate([0, 0, floor_z]) linear_extrude(depth + 1) pocket2d();
    }
    // Beam: stock from the body's far end to the tip, less the three cuts a router makes.
    module beam() translate([0, 0, up]) difference() {
        translate([-c - beam_l, -s/2, beam_z]) cube([beam_l + c + xt, s, s]);
        translate([-c, -s, beam_z - 1]) cube([xt + c + 1, 2*s, zk - beam_z + 1]);      // (2) step under the kama
        for (sy = [-1, 1]) {
            translate([-c, sy > 0 ? neck_w/2 : -s, beam_z - 1]) cube([neck_l, s - neck_w/2, s + 2]);    // notch
            translate([xs, sy > 0 ? head_w/2 : -s, beam_z - 1]) cube([xt - xs + 1, s - head_w/2, s + 2]);  // flank
        }
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "beam" || PART == "all") beam();

    hk = post_h - zk;                            // kama height
    v_beam = s*s*beam_l + (neck_w*neck_l + head_w*head_l)*hk;
    v_post = s*s*post_h - depth*(nf*xa + hf*(xb - xa));
    bearing = neck_w*xa + head_w*head_l;         // kama underside over the floor
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam\"],\"bear\":[[\"post\",\"beam\"]],",
        "\"moves\":[\"beam\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"beam\":\"-z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"beam\":", v_beam, dogbone ? "" : str(",\"post\":", v_post), "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " neck=", neck_w, "/", nf, " head=", head_w, "/", hf,
        " neck_l=", neck_l, " wing=", xa, " head_l=", head_l, "/", xb - xa, " kama_h=", hk, " floor_z=", floor_z,
        " floor_gap=", c, " shoulder_gap=", c, " tip_gap=", c, " face_gap=", c, " pull_play=", c + scallop, " wing_flat=", max(0, flat),
        " rem_head=", rem_head - (dogbone ? pen : 0), " back=", back - (dogbone ? pen : 0),
        " bearing_mm2=", bearing, " lift=", up, " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 4 : 0,
        " dogbone_bite=", dogbone ? pen : 0, " uplift_lock=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 4, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
sage_kama(EMIT=true);
