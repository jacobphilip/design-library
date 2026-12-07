// A6-67 rod grille between a sill and a girt (HABS NY-6133, Johannes Decker Barn). mm. 2026-10-20.
// Load ±y: an animal leans between two rods; each rod bears on the walls of its two bores (sill top, girt underside,
// gap CLR) and bends between them. A rod lifting meets its girt bore's ceiling; the girt sits on its posts' shoulders.
// Proportions are web/model.js's, in inches times K = STOCK/5.75 (the 4¾ x 5¾ in girt, 2 in rods 11 in o.c.); the
// rise is the page's short 12 in (the barn's is 63 in). No library: cube/cylinder/polygon only.
// CHOSEN (not in the record): the girt FRAMED ONTO THE POST HEADS on stub tenons (TENON_*), so it drops straight down
// over the rods and seats on the shoulders; model.js butts it between taller posts and leaves A6-05 off. The bores'
// 1½ in depth is the page's reading (the rods are missing). The post-to-sill joint is not drawn: one printed body.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED, round each rod, at every bore floor, tenon and shoulder.
// CNC "2", BIT_D flat end mill, BIT_D absolute at every STOCK. Setup 1: sill top face up, three bores. Setup 2: girt
// underside up, three bores and two mortises, each with four dogbones. Setup 3: each post's head held upright, the
// tenon's shoulders cut round it (no inside vertical corner). The rods are round stock, turned or bought, not routed.
// Print (PETG): sill+posts as modelled (+z), bores open up; girt upside down (-z), top on the bed so its bores and
// mortises open up; rods standing (+z). No overhang or bridge. Watch the 4 mm rods: slow the last layers.
// STOCK 12 is the smallest that keeps the mortise wider than a 6.35 bit; the coupon is then 134 mm long.
// POSE 0 = assembled; to 0.5 the girt lifts clear, from 0.5 to 1 the rods lift out of the sill too.
STOCK = 12;          // mm girt width, y; scales every inch below (-D STOCK=146.05 is the barn's 5¾ in)
ROD = 2;             // in rod diameter (record: 2 in)
OC = 11;             // in rod spacing on centre (record: approx. 11 in)
N_RODS = 3;          // rods in the coupon
RISE = 12;           // in clear height sill top to girt underside (page coupon 12; barn 63)
BORE = 1.5;          // in bore depth at each end (page's reading, ESTIMATED)
POST = 10;           // in post width along the sill, x (page)
SILL_W = 10;         // in sill and post width, y (page)
SILL_D = 6;          // in sill depth, z (page)
GIRT_D = 4.75;       // in girt depth, z (record: 4¾ in)
TENON_X = 5;         // in post-head tenon along x, CHOSEN (half the post)
TENON_Y = 2.875;     // in post-head tenon across y, CHOSEN (half the girt)
TENON_H = 2.375;     // in post-head tenon height, CHOSEN (half the girt depth)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in flat end mill); does not scale
DOGBONE = true;      // true: dogbone the girt mortises' corners; false: square, hand-cut
PART = "all";        // sill | girt | rod_a | rod_b | rod_c | all | none
POSE = 0;            // 0 = assembled; 0.5 = girt lifted clear; 1 = rods lifted out too

function _q(l, i=0) = i >= len(l) ? "" : str(i ? "," : "", "\"", l[i], "\"", _q(l, i + 1));
function _kv(k, v, i=0) = i >= len(k) ? "" : str(i ? "," : "", "\"", k[i], "\":", v[i], _kv(k, v, i + 1));
function _bear(r, i=0) = i >= len(r) ? "" : str(",[\"", r[i], "\",\"sill\"],[\"", r[i], "\",\"girt\"]", _bear(r, i + 1));
function _ngon(R, n=48) = n/2*R*R*sin(360/n);   // area of OpenSCAD's n-gon circle of radius R

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module rod_grille(stock=STOCK, rod=ROD, oc_in=OC, n_rods=N_RODS, rise=RISE, bore=BORE, post=POST, sill_w=SILL_W,
        sill_d=SILL_D, girt_d=GIRT_D, tenon_x=TENON_X, tenon_y=TENON_Y, tenon_h=TENON_H, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    k = stock/5.75;  c = clr;  n = max(1, round(n_rods));
    r = rod*k/2;  oc = oc_in*k;  G = rise*k;  b = bore*k;  pw = post*k;  sw = sill_w*k;  sd = sill_d*k;
    gw = stock;  gd = girt_d*k;  tx = tenon_x*k;  ty = tenon_y*k;  th = tenon_h*k;
    xs = [for (i = [0:n - 1]) (i - (n - 1)/2)*oc];
    half = (n + 1)*oc/2;  X0 = half + pw;                 // posts' inner faces an o.c. past the end rods
    xp = half + pw/2;                                     // post and tenon centre
    mx = tx + 2*c;  my = ty + 2*c;                        // girt mortise
    zg = G + c;                                           // girt underside, CLR over the post shoulders
    rod_len = G + 2*b - c;  rod_z = -b + c;               // CLR at the sill bore floor and the girt bore ceiling
    rb = bit_d/2;  od = (rb - 0.05)/sqrt(2);              // dogbone centre in the mortise, edge 0.05 past the corner
    names = [for (i = [0:n - 1]) str("rod_", chr(97 + i))];
    t1 = min(1, 2*POSE);  t2 = max(0, 2*POSE - 1);
    lift_r = t2*(b + 2);  lift_g = t1*(max(b, th) + 2) + lift_r;
    wallG = gw/2 - r - c;  wallS = sw/2 - r - c;
    seg = rb*rb*acos(od/rb)*PI/180 - od*sqrt(rb*rb - od*od);   // one dogbone's bite past one wall
    wallM = gw/2 - my/2 - (dogbone ? rb - od : 0);
    assert(POSE >= 0 && POSE <= 1);
    assert(oc > 2*r + 2*c + 1.2, "rods' bores run into each other");
    assert(min(wallG, wallS) >= 1.2, "a bore wall is under three 0.4 mm lines");
    assert(gd - max(b, th) >= 1.2, "girt above a bore or mortise is under three 0.4 mm lines");
    assert(sd - b >= 1.2, "sill under a bore is under three 0.4 mm lines");
    assert(min(mx, my) >= bit_d, "the bit does not fit the girt mortise");
    assert(wallM >= 1.2, "girt wall beside a mortise is under three 0.4 mm lines");
    assert((pw - mx)/2 - (dogbone ? rb - od : 0) >= 1.2, "girt end wall beside a mortise is under three 0.4 mm lines");

    module sill() difference() {                          // sill with both posts and their head tenons, one body
        union() {
            rotate([90, 0, 0]) linear_extrude(sw, center=true)
                polygon([[-X0, -sd], [X0, -sd], [X0, G], [half, G], [half, 0], [-half, 0], [-half, G], [-X0, G]]);
            for (s = [-1, 1]) translate([s*xp - tx/2, -ty/2, G - 0.01]) cube([tx, ty, th + 0.01]);
        }
        for (x = xs) translate([x, 0, -b]) cylinder(r=r + c, h=b + 1, $fn=48);
    }
    module girt() difference() {
        translate([-X0, -gw/2, zg]) cube([2*X0, gw, gd]);
        for (x = xs) translate([x, 0, zg - 1]) cylinder(r=r + c, h=b + 1, $fn=48);
        for (s = [-1, 1]) {
            translate([s*xp - mx/2, -my/2, zg - 1]) cube([mx, my, th + 1]);
            if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
                translate([s*xp + sx*(mx/2 - od), sy*(my/2 - od), zg - 1]) cylinder(r=rb, h=th + 1, $fn=48);
        }
    }
    module rodp(x) translate([x, 0, rod_z]) cylinder(r=r, h=rod_len, $fn=48);

    if (PART == "sill" || PART == "all") sill();
    if (PART == "girt" || PART == "all") translate([0, 0, lift_g]) girt();
    for (i = [0:n - 1]) if (PART == names[i] || PART == "all") translate([0, 0, lift_r]) rodp(xs[i]);

    // Analytic volumes: stock less its cuts. Dogbone bites counted as two wall segments each; where two bones
    // overlap past the same wall the double count is about 0.2 % of the girt.
    v_sill = (2*X0*sd + 2*pw*G)*sw + 2*tx*ty*th - n*_ngon(r + c)*b;
    v_girt = 2*X0*gw*gd - n*_ngon(r + c)*b - 2*(mx*my + (dogbone ? 8*seg : 0))*th;
    v_rod = _ngon(r)*rod_len;
    parts = concat(["sill", "girt"], names);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[", _q(parts), "],\"bear\":[[\"girt\",\"sill\"]", _bear(names), "],",
        "\"moves\":[", _q(concat(["girt"], names)), "],\"stays\":[\"sill\"],\"clr\":", c, ",",
        "\"print\":{", _kv(parts, concat(["\"+z\"", "\"-z\""], [for (i = [0:n - 1]) "\"+z\""])), "},\"bought\":[],",
        "\"analytic\":{", _kv(parts, concat([v_sill, v_girt], [for (i = [0:n - 1]) v_rod])), "}}"));
    if (EMIT) echo("DERIVED", str("k_mm_per_in=", k, " rod_d=", 2*r, " bore_d=", 2*(r + c), " oc=", oc,
        " gap_between_rods=", oc - 2*r, " rise=", G, " bore_depth=", b, " rod_len=", rod_len,
        " rod_engagement_sill=", b - c, " rod_engagement_girt=", b - c, " wall_girt=", wallG, " wall_sill=", wallS,
        " tenon=", tx, "x", ty, "x", th, " mortise=", mx, "x", my, "x", th, " wall_mortise=", wallM,
        " length=", 2*X0, " height=", sd + zg + gd, " girt_lift=", lift_g, " rod_lift=", lift_r,
        " dogbone_corners=", dogbone ? 8 : 0, " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
rod_grille(EMIT=true);
