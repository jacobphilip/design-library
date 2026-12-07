// A10-31 bay-roof hip rafter over a canted (135 deg) corner of a bay's plate. mm. 2026-10-20.
// Frame (web/model.js): face plate along +x, its outer face on y=0, bay inside +y; the cant is its mirror across
// the 67.5 deg bisector m. Load: each jack's level SEAT bears -z on the plate top, its plumb heel +y on the plate's
// outer face; the hip's seat bears -z on the plate's corner, its two-faced heel on both outer faces; the jacks'
// heads bear on the hip's sides (nailed in wood; nothing here holds them).
// From web/model.js (1:6): plate 15 x 7, rafters and hip 7 x 24, 8:12, tails 10, jack at x 25, hip 62 along m,
// arms 55; hip pitch = commons x cos 22.5, top dropped so its arrises lie in the two roof planes. Every length is
// that ratio of STOCK; CLR does not scale. CHOSEN, not on the page: the hip's heel is two plumb faces wrapping the
// corner (the page draws one square face), and the dogbone. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "hand": a router profiles each jack lying on a face (tail, bird's mouth dogboned, top, underside) and the
// hip's side profile; a saw finishes the jacks' compound head cut (plumb, 67.5 deg side cut to the hip) and the
// hip's V-heel, its 135 deg inside corner chiselled square. No library: polyhedron, cube, cylinder only.
// Print (PETG): plate flat (+z); every rafter on a side face so seat, heel and head are walls. The MANIFEST gives
// each build direction in the assembled frame (face jack -x; hip and cant jack as vectors, their sides 22.5 and 45
// deg off the axes), so Gate 7 screens LAY's attitudes with no flag. EXPORT FOR PRINT: -D LAY=true, one plate.
// Watch elephant foot on each rafter's bed face at the bird's mouth. A coupon tests the fit, not a roof load.
STOCK = 24;            // mm rafter and hip depth (page 24 at 1:6; -D STOCK=144 is the page's 1:1, a 2x6 is 139.7)
PW = 0.625*STOCK;      // mm plate width, outer to inner face (page 15)
PT = 7/24*STOCK;       // mm plate thickness (page 7)
RT = 7/24*STOCK;       // mm rafter and hip thickness (page 7)
PITCH = 8;             // rise per 12 of run, the commons' and jacks' pitch
TAIL = 10/24*STOCK;    // mm jack tail past the plate's outer face, level (page 10)
XJ = 25/24*STOCK;      // mm face jack's centre line from the corner, along x (page 25)
UH = 62/24*STOCK;      // mm hip's head end along the bisector from the corner (page 62)
L = 55/24*STOCK;       // mm each plate arm's outer length from the corner (page 55)
CLR = 0.20;            // mm clearance per face (seats, heels, heads), UNVERIFIED
BIT_D = 6.35;          // mm router bit, 1/4 in
DOGBONE = true;        // false: square jack heel/seat corner, the hand-sawn version
LAY = false;           // true: the print layout, each part on the bed in its print attitude
PART = "all";          // plate | hip | face_jack | cant_jack | all | none
POSE = 0;              // 0 = assembled; 0-0.5 the jacks come away from the hip, 0.5-1 the hip lifts off the corner

function bh_pz(P, q) = P[0] + P[1]*q[0] + P[2]*q[1];

// A prism on a plan polygon Q (counter-clockwise) between the planes z = b[0] + b[1]x + b[2]y and t.
module bh_slab(Q, b, t) {
    n = len(Q);
    polyhedron(concat([for (q = Q) [q[0], q[1], bh_pz(b, q)]], [for (q = Q) [q[0], q[1], bh_pz(t, q)]]),
        concat([[for (i = [0:n - 1]) i]], [[for (i = [n - 1:-1:0]) n + i]],
               [for (i = [0:n - 1]) [n + i, n + (i + 1) % n, (i + 1) % n, i]]));
}

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module bay_hip_rafter(stock=STOCK, pw=PW, pt=PT, rt=RT, pitch=PITCH, tail=TAIL, xj=XJ, uh=UH, l=L, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, lay=LAY, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  p = pitch/12;  s22 = sin(22.5);  c22 = cos(22.5);  h2 = sqrt(0.5);
    m = [s22, c22];  mp = [c22, -s22];                           // the bisector, and across it toward the face
    D = stock*sqrt(1 + p*p);                                     // jack's plumb depth
    ph = p*c22;  Dh = stock*sqrt(1 + ph*ph);                     // hip's pitch and plumb depth
    zs = pt + c;                                                 // every seat, CLR over the plate top
    Z0 = zs + D - p*pw;                                          // roof plane z = Z0 + p*y on the face
    drop = p*s22*rt/2;                                           // hip top below the roof planes at its centre
    uT = -tail/c22;  u0 = -c/c22;                                // hip tail end; its V-heel's vertex
    k = rt/2 + c;                                                // jack head plane: mp . (x,y) = k
    x0 = xj - rt/2;  x1 = xj + rt/2;
    yh = function(x) (c22*x - k)/s22;                            // jack head's y at x
    zu = function(y) Z0 - D + p*y;  zt = function(y) Z0 + p*y;
    hb = function(u) Z0 - drop - Dh + ph*u;  ht = function(u) Z0 - drop + ph*u;
    u_seat = (zs - hb(0))/ph;                                    // hip seat's head end, where its underside rises off
    r = bit_d/2;  dz = (r - 0.05)*h2;  bite = r*sqrt(2);
    jack_heel = zs - zu(-c);  hip_heel = zs - hb(u0);
    jack_bm = jack_heel/sqrt(1 + p*p);                           // bird's mouth depth, square to the jack
    hip_bm = hip_heel/sqrt(1 + ph*ph);
    ok = D > Dh && Z0 - drop > zs + stock/2;                     // the page's check
    t0 = max(0, min(1, POSE/0.5));  t1 = max(0, min(1, (POSE - 0.5)/0.5));
    ej = [0, -0.5*D, 1.4*D];  ec = [-0.5*D*h2, -0.5*D*h2, 1.4*D];  eh = [-0.4*D*m[0], -0.4*D*m[1], 2.2*D];
    d = [-h2, h2];  nrm = [h2, h2];                              // cant's run, and its inward normal
    plate_q = [[0, 0], [l, 0], [l, pw], [pw*s22/c22, pw], l*d + pw*nrm, l*d];
    assert(POSE >= 0 && POSE <= 1);
    assert(yh(x0) > pw + 1, "face jack's head reaches the plate");
    assert(x0 > pw*s22/c22 + 1, "face jack sits on the corner, not the face plate");
    assert(stock - jack_bm >= 3 && stock - hip_bm >= 3, "remaining depth over a bird's mouth under 3 mm");
    assert(!dogbone || (jack_heel > bite + 1 && pw + c > bite + 1), "dogbone takes the whole heel or seat");
    assert(u_seat > pw/c22 && u_seat < uh, "hip seat must pass the plate's inner corner");

    module plate() linear_extrude(pt) polygon(plate_q);
    module face_jack() difference() {
        bh_slab([[x0, -tail], [x1, -tail], [x1, yh(x1)], [x0, yh(x0)]], [Z0 - D, 0, p], [Z0, 0, p]);
        translate([x0 - 1, -c, zu(-tail) - 1]) cube([rt + 2, pw + c + 1, zs - zu(-tail) + 1]);
        if (dogbone) translate([x0 - 1, -c + dz, zs - dz]) rotate([0, 90, 0]) cylinder(r=r, h=rt + 2, $fn=32);
    }
    // the hip in its own frame: u along m (x), w' along -mp (y), z
    module hip_local() {
        uv = function(w) (-c + abs(w)*s22)/c22;                  // heel faces, CLR off each plate outer face
        difference() {
            bh_slab([[uT, -rt/2], [uh, -rt/2], [uh, rt/2], [uT, rt/2]], [Z0 - drop - Dh, ph, 0], [Z0 - drop, ph, 0]);
            translate([0, 0, hb(uT) - 1]) linear_extrude(zs - hb(uT) + 1)
                polygon([[u0, 0], [uv(rt), -rt], [uh + 5, -rt], [uh + 5, rt], [uv(rt), rt]]);
        }
    }
    module hip() rotate([0, 0, 67.5]) hip_local();
    module cant_jack() mirror([mp[0], mp[1], 0]) face_jack();

    g = 8;                                                       // mm between parts on the print plate
    jx = [zu(-tail), zt(yh(x1))];  jy = [-tail, yh(x1)];         // laid jack's x and y extents
    py = (l*d + pw*nrm)[1];  row = max(py, jy[1] - jy[0]);
    if (!lay) {
        if (PART == "plate" || PART == "all") plate();
        if (PART == "hip" || PART == "all") translate(eh*t1) hip();
        if (PART == "face_jack" || PART == "all") translate(ej*t0) face_jack();
        if (PART == "cant_jack" || PART == "all") translate(ec*t0) cant_jack();
    } else {
        if (PART == "plate" || PART == "all") translate([-l*d[0], 0, 0]) plate();
        if (PART == "face_jack" || PART == "all")
            translate([l - l*d[0] + g - jx[0], -jy[0], x1]) rotate([0, 90, 0]) face_jack();
        if (PART == "hip" || PART == "all")
            translate([-uT, row + g + ht(uh), rt/2]) rotate([90, 0, 0]) hip_local();
        if (PART == "cant_jack" || PART == "all")
            translate([uh - uT + g - jx[0], row + g + jy[1], x1]) mirror([0, 1, 0]) rotate([0, 90, 0]) face_jack();
    }

    if (EMIT) echo("MANIFEST", lay
        ? str("{\"parts\":[\"plate\",\"hip\",\"face_jack\",\"cant_jack\"],\"bear\":[],\"moves\":[],",
              "\"stays\":[\"plate\",\"hip\",\"face_jack\",\"cant_jack\"],",
              "\"print\":{\"plate\":\"+z\",\"hip\":\"+z\",\"face_jack\":\"+z\",\"cant_jack\":\"+z\"},\"bought\":[],",
              "\"clr\":", clr, "}")
        : str("{\"parts\":[\"plate\",\"hip\",\"face_jack\",\"cant_jack\"],",
              "\"bear\":[[\"hip\",\"plate\"],[\"face_jack\",\"plate\"],[\"cant_jack\",\"plate\"],",
              "[\"face_jack\",\"hip\"],[\"cant_jack\",\"hip\"]],",
              "\"moves\":[\"face_jack\",\"cant_jack\",\"hip\"],\"stays\":[\"plate\",\"hip\"],",
              "\"motion_windows\":{\"hip_moves\":[0.5,1],\"hip_stays\":[[0,0.5]]},",
              "\"print\":{\"plate\":\"+z\",\"face_jack\":\"-x\",\"hip\":[", -mp[0], ",", -mp[1], ",0],\"cant_jack\":[1,-1,0]},",
              "\"print_layout\":\"-D LAY=true\",\"bought\":[],",
              "\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " plate=", pw, "x", pt, " rafter=", rt, "x", stock,
        " pitch=", pitch, ":12 hip_pitch=", ph*12, ":12 jack_plumb_depth=", D, " hip_plumb_depth=", Dh,
        " hip_drop=", drop, " jack_heel=", jack_heel, " jack_birdsmouth=", jack_bm, " jack_remaining=", stock - jack_bm,
        " hip_heel=", hip_heel, " hip_birdsmouth=", hip_bm, " hip_remaining=", stock - hip_bm,
        " hip_seat_u=", u0, "..", u_seat, " plate_inner_corner_u=", pw/c22, " jack_head_y=", yh(x0), "..", yh(x1),
        " head_side_cut_deg=67.5 seat_gap=", c, " heel_gap=", c, " head_gap=", c, " page_ok=", ok ? 1 : 0,
        " dogbone_corners=", dogbone ? 2 : 0, " jack_heel_land=", dogbone ? jack_heel - bite : jack_heel,
        " lay=", lay ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
bay_hip_rafter(EMIT=true);
