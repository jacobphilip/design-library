// A3-14 貫 nuki + 楔 kusabi: a penetrating tie through a post, locked by two wedges on its upper surface. mm. 2026-10-20.
// Post standing on z, nuki along x through it, kusabi driven along x from opposite faces into the slot above the nuki.
// Load: racking. The nuki bears on the mortise floor (-z) and its cheeks (y); the wedges take the vertical slack,
// bearing on the nuki's top and the mortise soffit, so the nuki cannot rattle. Not a tension or moment joint.
// From web/model.js: post 20 x 20 x 80, nuki 8 x 20 x 80, wedges 2.2 -> 3.2 thick, 4 proud, CLR 0.20 on every face.
// CHOSEN for CNC "1": the page tapers the post's soffit (a V in XZ, which no router reaches from one face); here the
// soffit is flat and the same 1.0 take-up is a low ridge on the nuki's top inside the post. Same gaps, same wedges.
// The wedges' tips stop CLR short of the post centre, so the pair never touch. No library: cube/polygon only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. TRAVEL = STOCK/2 withdraws each wedge clear of the post.
// CNC "1", one setup per piece, from one face: post lying on its x face, one through mortise (4 dogboned corners);
// nuki and wedges profiled from NUKI_T sheet laid on its y face (outside corners only; the ridge's 174 deg
// shoulders are left as cut). BIT_D 1/8 in keeps a bearing strip on floor and soffit; 1/4 in needs STOCK >= 35.
// DOGBONE=false is the hand-cut post, full bearing. Print (PETG), all as cut: post on its -x face (+x), mortise
// vertical, no bridge; nuki and wedges flat on -y (+y). The wedges' taper lies in the layers, not across them.
// The coupon proves the slide-through fit and the wedge take-up, not a racking stiffness.
STOCK = 20;            // mm post section (page 20); every default below follows it (-D STOCK=88.9 is a 4x4)
POST_H = 4*STOCK;      // mm post height (page 80)
NUKI_T = 0.4*STOCK;    // mm nuki thickness through the post, y (page 8); also the wedges' y
NUKI_H = STOCK;        // mm nuki height, z (page 20)
NUKI_L = 4*STOCK;      // mm nuki length, x (page 80)
W_THIN = 0.11*STOCK;   // mm wedge at the post centre (page 2.2)
W_THICK = 0.16*STOCK;  // mm wedge at the post face (page 3.2); take-up = W_THICK - W_THIN
W_PROUD = 0.2*STOCK;   // mm wedge standing out of the post face (page 4)
CLR = 0.20;            // mm per face: nuki cheeks and floor, wedge on nuki and soffit, UNVERIFIED
TRAVEL = STOCK/2;      // mm each wedge withdraws at POSE 1
BIT_D = 3.175;         // mm router bit (1/8 in): a 6.35 bit's dogbones meet across the 8.4 mortise and eat the soffit
DOGBONE = true;        // true: dogbone the mortise's four corners; false: square, hand-cut
PART = "all";          // post | nuki | wedge_a | wedge_b | all | none
POSE = 0;              // 0 = wedges driven home, 1 = both withdrawn TRAVEL along x
EPS = 0.01;            // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module nuki_wedged_tie(stock=STOCK, post_h=POST_H, nuki_t=NUKI_T, nuki_h=NUKI_H, nuki_l=NUKI_L,
        w_thin=W_THIN, w_thick=W_THICK, w_proud=W_PROUD, clr=CLR, travel=TRAVEL, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  hx = s/2;  c = clr;
    take = w_thick - w_thin;              // ridge height on the nuki
    nz0 = (post_h - nuki_h)/2;  nz1 = nz0 + nuki_h;
    my = nuki_t/2 + c;                    // mortise half width, y
    mz0 = nz0 - c;                        // mortise floor
    zs = nz1 + w_thick + 2*c;             // mortise soffit
    w_top = nz1 + c + w_thick;            // wedge top
    tip = c;                              // wedge thin end, x
    cheek = hx - my;  horn = mz0;  upper = post_h - zs;
    slope = atan(take/hx);
    r = bit_d/2;  k = (r - 0.05)/sqrt(2); // dogbone centre r - 0.05 from the corner along the bisector, in the mortise
    land = 2*(my - k - r);                // floor and soffit left flat between the two dogbones
    run = travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(take >= 0.05 && w_thin > 0, "wedge thin end must be thinner than the thick end");
    assert(min(cheek - (dogbone ? r - k : 0), horn, upper) >= 1.2, "a post wall is under three 0.4 mm lines");
    assert(2*my > bit_d, "the bit does not fit the mortise");
    assert(!dogbone || land >= nuki_t/4, "dogbones leave under a quarter of the floor and soffit to bear on");
    assert(nuki_l/2 > hx + w_proud + travel, "the nuki is shorter than the wedges' run");
    assert(travel >= hx - tip, "TRAVEL leaves a wedge in the post");

    module nuki2d() polygon([[-nuki_l/2, nz0], [nuki_l/2, nz0], [nuki_l/2, nz1], [hx, nz1], [0, nz1 + take],
        [-hx, nz1], [-nuki_l/2, nz1]]);
    module wedge2d() difference() {
        polygon([[tip, nz1], [hx + w_proud, nz1], [hx + w_proud, w_top], [tip, w_top]]);
        offset(delta=c) nuki2d();         // CLR measured normal to the ridge, not straight down
    }
    module xz(h) rotate([90, 0, 0]) linear_extrude(h, center=true) children();

    module post() difference() {
        translate([-hx, -hx, 0]) cube([s, s, post_h]);
        translate([-hx - EPS, -my, mz0]) cube([s + 2*EPS, 2*my, zs - mz0]);
        if (dogbone) for (sy = [-1, 1], z = [[mz0, 1], [zs, -1]])
            translate([0, sy*(my - k), z[0] + z[1]*k]) rotate([0, 90, 0]) cylinder(r=r, h=s + 2*EPS, center=true);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "nuki" || PART == "all") xz(nuki_t) nuki2d();
    if (PART == "wedge_a" || PART == "all") translate([run, 0, 0]) xz(nuki_t) wedge2d();
    if (PART == "wedge_b" || PART == "all") translate([-run, 0, 0]) mirror([1, 0, 0]) xz(nuki_t) wedge2d();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"nuki\",\"wedge_a\",\"wedge_b\"],",
        "\"bear\":[[\"nuki\",\"post\"],[\"wedge_a\",\"nuki\"],[\"wedge_a\",\"post\"],[\"wedge_b\",\"nuki\"],[\"wedge_b\",\"post\"]],",
        "\"moves\":[\"wedge_a\",\"wedge_b\"],\"stays\":[\"post\",\"nuki\"],",
        "\"print\":{\"post\":\"+x\",\"nuki\":\"+y\",\"wedge_a\":\"+y\",\"wedge_b\":\"+y\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " post_h=", post_h, " nuki=", nuki_t, "x", nuki_h, "x", nuki_l,
        " mortise=", 2*my, "x", zs - mz0, " slot_at_face=", zs - nz1, " take_up=", take, " ridge_slope_deg=", slope,
        " wedge_face=", w_thick, " wedge_tip=", w_top - (nz1 + take*(1 - tip/hx) + c/cos(slope)),
        " wedge_len=", hx + w_proud - tip, " cheek=", cheek, " horn=", horn, " upper=", upper,
        " travel=", run, " of ", travel, " dogbone_corners=", dogbone ? 4 : 0, " dogbone_bite=", dogbone ? r - k : 0, " bearing_land=", dogbone ? land : 2*my,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
nuki_wedged_tie(EMIT=true);
