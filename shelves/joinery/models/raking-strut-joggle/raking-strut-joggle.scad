// A6-25 raking strut joggle: king post foot, strut with two stub tenons, a length of principal. mm. 2026-10-20.
// Frame (web/model.js): truss in x-z, post axis z, y across; strut axis d = (sin th, 0, cos th) normal to the
// principal (th = pitch), so its housings are plain pockets square to it. Load: compression along d only, the
// principal's housing floor -> strut head end grain -> strut foot end grain -> the joggle's housing floor. The
// stub tenons and housing cheeks only locate; nothing claims tension, so there is no peg.
// No library: cube(), polygon() and multmatrix() only, so the file evaluates fast and can run live.
// From web/model.js: stock 20, every proportion of it, pitch 9:12, CLR .2 per cheek. MEASURED: nothing; CLR is
// UNVERIFIED. CHOSEN here, against the page's gap 0: both end-grain floors also sit CLR apart at POSE 0 (strut
// moved CLR, principal 2*CLR along d), and the principal's upper end is cut plumb through its soffit corner.
// CNC "hand": no router setup at the default. Both housings and the stub mortises are cut on a slope, square to
// the strut, by saw and chisel; the stub tenons are sawn. DOGBONE=true relieves the eight pocket corners in each
// member along d (a routed version, member fixtured with its floor level); it needs STOCK >= 24 to fit the bit.
// Print (PETG): post standing as modelled (+z), nothing past 45 deg. Principal on its plumb end (+x): one wall of
// each pocket leans 53 deg. Strut on a side (+y): the stub tenons start 4.5 mm up, an 8.0 mm ledge: slicer supports
// under them (print_accept, Jacob 2026-10-21); the bearing shoulders print as crisp walls. A fit test, not a truss.
// -D STOCK=139.7 is the 6x6 truss (strut ~98 x 98); CLR stays 0.20 at every size.
STOCK = 20;            // mm king post section; every length below follows it (-D STOCK=139.7 is a 6x6)
RISE = 9;              // in per 12 in of run, principal pitch
POST_H = 2.4*STOCK;    // mm post height above its foot
STRUT_W = 0.7*STOCK;   // mm strut width along y
STRUT_D = 0.7*STOCK;   // mm strut depth, along the principal
STRUT_L = 1.6*STOCK;   // mm strut length, shoulder to shoulder
RAFTER_H = 1.6*STOCK;  // mm principal depth, along d
RAFTER_UP = 0.8*STOCK; // mm principal soffit up-slope of the strut axis
RAFTER_DN = 1.2*STOCK; // mm principal down-slope of the strut axis
TENON_W = 0.25*STOCK;  // mm stub tenon thickness, along y
SHOULDER = 0.15*STOCK; // mm strut shoulder each side of the tenon, along the principal
TENON_L = 0.4*STOCK;   // mm stub tenon length
ABUT = 0.15*STOCK;     // mm housing depth: how far each strut end steps into its abutment
LIP = 0.15*STOCK;      // mm joggle lip beyond each housing cheek
UNDER = 0.25*STOCK;    // mm wood under the foot mortise
CLR = 0.20;            // mm clearance per face: cheeks, lips and both end-grain floors, UNVERIFIED
BIT_D = 6.35;          // mm router bit (absolute: it does not scale)
DOGBONE = false;       // true: relieve every pocket corner for BIT_D; false: the square, chiselled joint
PART = "all";          // post | strut | principal | all | none
POSE = 0;              // 0 = assembled; to 0.5 the principal lifts off along d, to 1 the strut slides out
EPS = 0.01;            // mm cut overshoot

// Area of a simple polygon (shoelace), for the analytic volumes.
function rs_area(q) = abs(0.5*rs_cross(q, 0));
function rs_cross(q, i) = i >= len(q) ? 0 :
    q[i][0]*q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0]*q[i][1] + rs_cross(q, i + 1);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module raking_strut_joggle(stock=STOCK, rise=RISE, post_h=POST_H, strut_w=STRUT_W, strut_d=STRUT_D,
        strut_l=STRUT_L, rafter_h=RAFTER_H, rafter_up=RAFTER_UP, rafter_dn=RAFTER_DN, tenon_w=TENON_W,
        shoulder=SHOULDER, tenon_l=TENON_L, abut=ABUT, lip=LIP, under=UNDER, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  th = atan(rise/12);  sn = sin(th);  cs = cos(th);
    sw = strut_w;  sd = strut_d;  L = strut_l;  hr = rafter_h;  a = abut;  tl = tenon_l;  tw = tenon_w;
    tk = sd - 2*shoulder;                                   // stub tenon depth, along the principal
    vin = -(sd/2 + c + lip);  vout = sd/2 + c + lip;  J = (vout - vin)*cs;      // joggle projection
    zc = under + (a + tl + c)*cs - (vout - tk/2 - c)*sn;    // joggle outer face height (page derivation)
    ox = s/2 - a*sn - vin*cs;  oz = zc - a*cs + vout*sn;    // O: strut foot centre on the joggle floor
    X = function(u, v) [ox + u*sn + v*cs, oz + u*cs - v*sn];   // u along d, v along the principal
    dv = [sn, 0, cs];
    Es = tl + a + 0.6*s;  Er = Es + tl + a + 0.6*s;         // page explode travels along d
    p1 = min(1, 2*POSE);  p2 = max(0, 2*POSE - 1);
    r = bit_d/2;  bo = (r - 0.05)/sqrt(2);                  // dogbone centre: in the cut-away, edge 0.05 past
    // Post profile, right half bottom -> top, then mirrored: foot, joggle face (u = a, square to d), shank.
    pr = [[s/2 + J, 0], [s/2 + J, zc], X(a, vin), [s/2, post_h]];
    post_q = concat(pr, [for (i = [len(pr) - 1:-1:0]) [-pr[i][0], pr[i][1]]]);
    // Principal profile: soffit u0, back u1, lower end square at v = dn, upper end plumb through the soffit corner.
    u0 = L - a;  u1 = u0 + hr;  xp = X(u0, -rafter_up)[0];  vb = (xp - ox - u1*sn)/cs;
    raf_q = [X(u0, -rafter_up), X(u0, rafter_dn), X(u1, rafter_dn), X(u1, vb)];
    wall = hr - a - tl - c;                                 // principal left above its mortise
    cheek = (sw - tw)/2;                                    // strut cheek beside the tenon
    air = (sw - tw)/2;                                      // tenon underside above the bed, strut on +y
    assert(POSE >= 0 && POSE <= 1);
    assert(tk >= 2 && cheek >= 2 && shoulder >= 1.2, "strut tenon or its shoulders too thin");
    assert(wall >= 3, "under 3 mm of principal above its mortise");
    assert(under >= 2 && zc > 0, "under 2 mm of wood below the foot mortise");
    assert(X(a, vin)[1] < post_h, "joggle runs past the post top");
    assert(xp > s/2 + 1, "principal reaches the post");
    assert(!dogbone || tw + 2*c >= bit_d, "the stub mortise is narrower than the bit: STOCK >= 24 or DOGBONE=false");

    // Local frame [u, v, y] -> world: u along d, v along the principal, origin O. Determinant +1.
    module local() multmatrix([[sn, cs, 0, ox], [0, 0, 1, 0], [cs, -sn, 0, oz], [0, 0, 0, 1]]) children();
    module box(u0_, u1_, v, y) translate([u0_, -v, -y]) cube([u1_ - u0_, 2*v, 2*y]);
    module bones(u0_, u1_, v, y) if (dogbone)
        for (i = [-1, 1], j = [-1, 1]) translate([u0_, i*(v - bo), j*(y - bo)])
            rotate([0, 90, 0]) cylinder(r=r, h=u1_ - u0_, $fn=32);
    // The housing and stub mortise an abutment needs, floor at u = f, opening toward -k*d (k = 1: post, -1: principal).
    module pockets(f, k) {
        hv = sd/2 + c;  hy = sw/2 + c;  mv = tk/2 + c;  my = tw/2 + c;  ue = f + k*(a + 1);  um = f - k*(tl + c);
        box(min(f, ue), max(f, ue), hv, hy);  bones(min(f, ue), max(f, ue), hv, hy);
        box(min(um, f + k*EPS), max(um, f + k*EPS), mv, my);  bones(min(um, f + k*EPS), max(um, f + k*EPS), mv, my);
    }
    module post() difference() {
        translate([0, s/2, 0]) rotate([90, 0, 0]) linear_extrude(s) polygon(post_q);
        local() pockets(0, 1);
        mirror([1, 0, 0]) local() pockets(0, 1);               // the mirror strut's housing, left empty
    }
    module strut() translate((c + Es*p2)*dv) local() {
        box(0, L, sd/2, sw/2);
        box(-tl, EPS, tk/2, tw/2);  box(L - EPS, L + tl, tk/2, tw/2);
    }
    module principal() translate((2*c + Er*p1)*dv) difference() {
        translate([0, s/2, 0]) rotate([90, 0, 0]) linear_extrude(s) polygon(raf_q);
        local() pockets(L, -1);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "strut" || PART == "all") strut();
    if (PART == "principal" || PART == "all") principal();

    // Analytic volumes, square-cornered only (dogbones overlap in the small pockets): stock less its cuts.
    hous = a*(sd + 2*c)*(sw + 2*c);  mort = (tl + c)*(tk + 2*c)*(tw + 2*c);
    v_post = rs_area(post_q)*s - 2*(hous + mort);
    v_strut = sd*sw*L + 2*tk*tw*tl;
    v_raf = rs_area(raf_q)*s - hous - mort;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"strut\",\"principal\"],",
        "\"bear\":[[\"post\",\"strut\"],[\"strut\",\"principal\"]],",
        "\"moves\":[\"strut\",\"principal\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"strut\":\"+y\",\"principal\":\"+x\"},",
        "\"print_accept\":{\"strut\":{\"kind\":\"ledge\",\"upto\":8.0,\"by\":\"Jacob\",\"date\":\"2026-11-01\",",
        "\"why\":\"slicer supports under the stub tenons\"}},\"bought\":[],\"clr\":", c,
        dogbone ? "" : str(",\"analytic\":{\"post\":", v_post, ",\"strut\":", v_strut, ",\"principal\":", v_raf, "}"),
        "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " pitch_deg=", th, " strut_above_horizontal_deg=", 90 - th,
        " housing_depth=", a, " stub_tenon=", tk, "x", tw, "x", tl, " mortise=", tk + 2*c, "x", tw + 2*c,
        " joggle_projection=", J, " joggle_face_z=", zc, " wood_under_mortise=", under, " principal_wall=", wall,
        " strut_cheek=", cheek, " floor_gap=", c, " cheek_gap=", c, " tenon_end_gap=", 2*c,
        " bearing_area_each_end=", sd*sw - tk*tw, " strut_travel=", Es*p2, " principal_travel=", Er*p1,
        " strut_tenon_air=", air, " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 24 : 0,
        " tension_claimed=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 0, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
raking_strut_joggle(EMIT=true);
