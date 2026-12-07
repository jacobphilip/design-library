// A6-06 wedged half-dovetail tie: side-entry tie tenon in a post, one flared cheek, removable wedge. mm. 2026-10-20.
// Frame (web/model.js): post x 0..STOCK, tie along x from -x, tenon level z=STOCK. Load: the tie's pull -x (post
// spread) bears on the FLARED cheek; the wedge, beside the straight cheek, holds the tie from shifting +y out of it.
// No library: cube(), polygon(), circle(), cylinder() only, so the file evaluates fast and can run live.
// From web/model.js: stock 20, post 3s high and 1.8s wide, tie 3s long, neck s/2, flare .2s, tenon .6s high,
// wedge .3s thick at the tenon base, taper .08. The flare and wedge faces keep CLR normal, as the page's flank does.
// CHOSEN here: the wedge runs to WEDGE_PROUD above the post so it can be pulled; the POSE travels. The page notes the
// wedge disposition still awaits a source plate. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "2". Post setup 1, on its -x face: throat and tapered wedge slot profiled through along x, one dogbone (slot
// floor). Setup 2, post tilted atan(FLARE) about z in a fixture: the flare pocketed through, dogbones top and bottom.
// Tie setup 1, top face up: the tenon plan profiled through, two root dogbones (nick the root ~1 mm), top shoulder
// pocketed. Setup 2, flipped: bottom shoulder. Wedge: profiled from flat stock. DOGBONE=false is the hand-cut joint.
// Print (PETG): all three +x. Post on its -x face, the mortise a vertical through-hole; tie standing on its end,
// tenon up, shoulders facing up (flat, the tenon would start in mid-air); wedge on its x face. Watch short grain
// at the flare and the slender standing tie (brim). Pose: 0 assembled; wedge out +z, tie +y, then tie out -x.
// -D STOCK=152.4 scales to a 6 in tie (CHOSEN example); CLR stays 0.20 at every size.
STOCK = 20;              // mm tie section and post depth along x; every length below follows it
POST_H = 3*STOCK;        // mm post height
POST_B = 0.9*STOCK;      // mm post half-width along y
TIE_L = 3*STOCK;         // mm tie length behind its shoulder
NECK = 0.25*STOCK;       // mm half the tenon width at its root (page neck .5 of stock, full width)
FLARE = 0.2*STOCK;       // mm the flared cheek widens over the tenon's length
TENON_H = 0.6*STOCK;     // mm tenon height, z
TENON_Z = STOCK;         // mm tenon underside above the post foot
WEDGE_W = 0.3*STOCK;     // mm wedge thickness at the tenon underside
TAPER = 0.08;            // wedge thickening per mm of height
WEDGE_PROUD = 0.25*STOCK; // mm wedge above the post top (CHOSEN, a grip to pull it)
CLR = 0.20;              // mm clearance per face, normal to every fitted face, UNVERIFIED
BIT_D = 6.35;            // mm router bit (1/4 in flat end mill)
DOGBONE = true;          // true: inside corners relieved for the bit; false: square, hand-cut
PART = "all";            // post | tie | wedge | all | none
POSE = 0;                // 0 = assembled; to 1/3 wedge lifted out, to 2/3 tie shifted +y, to 1 tie withdrawn -x
EPS = 0.01;              // mm cut overshoot
$fn = 32;

function hdt_unit(v) = v/norm(v);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module wedged_half_dovetail_tie(stock=STOCK, post_h=POST_H, post_b=POST_B, tie_l=TIE_L, neck=NECK, flare=FLARE,
        tenon_h=TENON_H, tenon_z=TENON_Z, wedge_w=WEDGE_W, taper=TAPER, wedge_proud=WEDGE_PROUD, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  n = neck;  f = flare;  z = tenon_z;  h = tenon_h;  k = taper;  c = clr;
    r = bit_d/2;  rb = r - 0.05;                 // dogbone centre from its corner: edge 0.05 past the corner
    fl = c*sqrt(1 + (f/s)^2);                    // y offset giving CLR normal to the flared cheek
    wl = c*sqrt(1 + k*k);                        // y offset giving CLR normal to the wedge's tapered face
    lo = z - c;  hi = z + h + c;                 // mortise floor and roof
    top = post_h + wedge_proud;                  // wedge top
    wy = function(t) n + c + wedge_w + k*(t - z); // wedge outer face at height t
    cy = function(t) wy(t) + wl;                 // post slot cheek at height t
    ang = atan(f/s);  hyp = sqrt(s*s + f*f);
    fw = f + 2;                                  // flare cut width normal to its face (reaches into the throat)
    fe = 3*fw;                                   // flare cut run-out past each post face
    t0 = z - (s - h)/2;                          // tie underside
    yF = -n + f*c/s;                             // flared cheek at the shoulder x=-c
    shift = f + 2*c;  pull = s + 2;  lift = post_h - z + 2;
    p1 = min(1, max(0, 3*POSE));  p2 = min(1, max(0, 3*POSE - 1));  p3 = min(1, max(0, 3*POSE - 2));
    wall_flare = post_b - (n + f + fl);          // post left outside the flare at x=s
    wall_cheek = post_b - cy(post_h);            // post left outside the wedge slot at its top
    slot_min = cy(hi) - n;                       // narrowest wedge slot the setup-1 bit passes
    head = f - fl;                               // flared head past the throat, the plan lock
    assert(POSE >= 0 && POSE <= 1);
    assert(min(wall_flare, wall_cheek) >= 2, "a post wall is under 2 mm");
    assert(post_h - hi >= 3 && lo >= 3, "under 3 mm of post above or below the mortise");
    assert(h < s && n + f < s/2 && n < s/2, "the tenon must be inside the tie section");
    assert(wedge_w + wl > f + 2*c, "the tie cannot shift out of the flare beside the slot");
    assert(!dogbone || slot_min >= bit_d, "the bit does not fit the wedge slot");
    assert(!dogbone || h + 2*c >= bit_d, "the bit does not fit the mortise height");

    module yz(pts, x0, x1) translate([x0, 0, 0]) rotate([90, 0, 90]) linear_extrude(x1 - x0) polygon(pts);
    // The flare cut frame: origin on the flared cheek at the post's -x face, X along the cheek, Y into the cut.
    module flare_frame() translate([0, -n - fl, 0]) rotate([0, 0, -ang]) children();

    module post() difference() {
        translate([0, -post_b, 0]) cube([s, 2*post_b, post_h]);
        // Setup 1: throat and wedge slot, along x. Its -y side sits inside the flare cut, never on it.
        yz([[-n - fl + 0.5, lo], [cy(lo), lo], [cy(post_h + 1), post_h + 1], [n, post_h + 1], [n, hi],
            [-n - fl + 0.5, hi]], -EPS, s + EPS);
        if (dogbone) {
            u = hdt_unit(hdt_unit([-1, 0]) + hdt_unit([k, 1]));     // bisector, slot floor to tapered cheek
            translate([-EPS, cy(lo) + rb*u[0], lo + rb*u[1]]) rotate([0, 90, 0]) cylinder(r=r, h=s + 2*EPS);
        }
        // Setup 2: the flare, along its own cheek.
        flare_frame() {
            translate([-fe, 0, lo]) cube([hyp + 2*fe, fw, h + 2*c]);
            if (dogbone) for (zc = [lo + rb/sqrt(2), hi - rb/sqrt(2)])
                translate([-fe, rb/sqrt(2), zc]) rotate([0, 90, 0]) cylinder(r=r, h=hyp + 2*fe);
        }
    }
    module tie() translate([-pull*p3, shift*p2, 0]) difference() {
        union() {
            translate([-c - tie_l, -s/2, t0]) cube([tie_l, s, s]);
            translate([0, 0, z]) linear_extrude(h)
                polygon([[-c - 1, -n + f*(c + 1)/s], [s, -n - f], [s, n], [-c - 1, n]]);
        }
        if (dogbone) {
            ua = hdt_unit([1, 1]);
            ub = hdt_unit(hdt_unit([0, -1]) + hdt_unit([s, -f]));
            for (q = [[-c + rb*ua[0], n + rb*ua[1]], [-c + rb*ub[0], yF + rb*ub[1]]])
                translate([q[0], q[1], t0 - 1]) cylinder(r=r, h=s + 2);
        }
    }
    module wedge() translate([0, 0, lift*p1])
        yz([[n + c, z], [wy(z), z], [wy(top), top], [n + c, top]], 0, s);

    if (PART == "post" || PART == "all") post();
    if (PART == "tie" || PART == "all") tie();
    if (PART == "wedge" || PART == "all") wedge();

    v_wedge = (wedge_w + (wy(top) - n - c))/2*(top - z)*s;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"tie\",\"wedge\"],",
        "\"bear\":[[\"post\",\"tie\"],[\"tie\",\"wedge\"],[\"post\",\"wedge\"]],",
        "\"moves\":[\"tie\",\"wedge\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+x\",\"tie\":\"+x\",\"wedge\":\"+x\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"wedge\":", v_wedge, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " post=", s, "x", 2*post_b, "x", post_h, " tie=", s, "x", s, "x", tie_l,
        " tenon_root=", 2*n, " tenon_head=", 2*n + f, " tenon_h=", h, " engagement=", s,
        " mortise_h=", h + 2*c, " head_past_throat=", head, " release_shift=", shift,
        " wedge=", wedge_w, "..", wy(top) - n - c, " wedge_len=", top - z, " wedge_proud=", wedge_proud,
        " slot_min=", slot_min, " wall_flare=", wall_flare, " wall_cheek=", wall_cheek,
        " gap_normal=", c, " lift=", lift*p1, " shift=", shift*p2, " pull=", pull*p3,
        " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 5 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
wedged_half_dovetail_tie(EMIT=true);
