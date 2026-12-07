// A6-80 wheel wedged on a many-faced shaft (HAER PA-64, Betz's Mill, sheet 6 A/C). mm. 2026-10-20.
// The wallower's disc, trimmed to its hub, on the 12-faced counter shaft; its eye one gap larger on every flat; wedges
// on alternate flats, heads proud. Frame: shaft axis +z, the disc's back face z=0, a wedge's flat normal at j*60 deg.
// Load: torque about z. The eye's flats bear on the wedges' outer faces, the wedges' inner faces on the shaft's flats
// (compression across the wedge), so faces carry it, not friction; the lips on the disc face take thrust along z.
// From web/model.js (inches x SCALE): across flats 12.6, gap 1, disc 22, disc 3 thick, wedge 2.5 wide narrowing to
// 1.5 at the point, head 1.5 proud, lip 0.5, shaft 4 below and 6 above. The page's gap and wedge sizes are ESTIMATED.
// CHOSEN here: the wedge also tapers in THICKNESS (WEDGE_SLOPE 1:6 on its outer face; a wedge of even thickness
// cannot tighten) and rests DRIVE short of home, so driving it home takes up both CLRs plus SQUEEZE. No library.
// MEASURED: nothing. CLR 0.20 per face and SQUEEZE are UNVERIFIED. POSE 0 = assembled, wedges undriven by DRIVE.
// CNC "hand": the shaft's twelve flats are hewn and planed along its length; the wedges are split and shaved.
// The disc is one router setup (face up): eye pocketed through, its twelve 150-deg corners dogboned, rim profiled.
// Print (PETG): shaft standing (+z); wheel flat (+z), the eye's walls vertical; wedges head down (-z), so every face
// of the narrowing body leans in over the one below. Layers stack along each wedge: it is driven in compression.
// At rest the wedge's outer face passes the eye's front edge at CLR/sqrt(1+slope^2) = 0.197 mm, not 0.2.
// POSE 1: the wedges knocked back out (+z, twice as fast) and the wheel slid off the top; the shaft stays.
SCALE = 3.5;              // mm per inch of the real joint (-D SCALE=25.4 is full size, a 12.6 in shaft)
N = 12;                   // shaft faces (page 12; the master wheel's shaft has 16)
AF = 12.6*SCALE;          // mm shaft across flats (page 12.6 in)
GAP = 1.0*SCALE;          // mm eye larger than the shaft on every flat (page 1 in, ESTIMATED)
DISC_D = 22*SCALE;        // mm wheel (hub) diameter (page 22 in)
THICK = 3*SCALE;          // mm wheel disc thickness, the router's stock (page 3 in)
WW = 2.5*SCALE;           // mm wedge width at its head (page 2.5 in, ESTIMATED)
WT = 1.5*SCALE;           // mm wedge width at its point (page 1.5 in, ESTIMATED)
HEAD = 1.5*SCALE;         // mm head proud of the lip's underside (page 1.5 in, ESTIMATED)
LIP = 0.5*SCALE;          // mm lip reaching over the disc face past the eye (page 0.5 in, ESTIMATED)
BELOW = 4*SCALE;          // mm shaft below the disc (page 4 in)
ABOVE = 6*SCALE;          // mm shaft above the disc (page 6 in)
WEDGE_SLOPE = 1/6;        // thickness taper per mm of length, outer face only (CHOSEN, a common wedge)
SQUEEZE = 0.10;           // mm interference across the gap when driven home (CHOSEN, UNVERIFIED; absolute)
CLR = 0.20;               // mm per face: wedge to shaft flat, wedge to eye flat (UNVERIFIED; absolute)
BIT_D = 6.35;             // mm router bit (1/4 in flat end mill)
DOGBONE = true;           // true: the eye's corners relieved for the bit; false: square, hand-cut
PART = "all";             // shaft | wheel | wedge1 ... wedge6 | all | none
POSE = 0;                 // 0 = assembled, wedges DRIVE short of home; 1 = wedges out, wheel off the shaft
EPS = 0.01;               // mm cut overshoot
$fn = 96;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
function a6_80_ngon(n, af) = let(r = af/2/cos(180/n)) [for (j = [0:n - 1]) r*[cos((j + 0.5)*360/n), sin((j + 0.5)*360/n)]];

// The eye: an n-gon, apothem af/2+gap, through z=0..thick, each corner dogboned from inside the hole.
module a6_80_eye_cut(n=N, af=AF, gap=GAP, thick=THICK, bit_d=BIT_D, dogbone=DOGBONE) {
    a = af/2 + gap;  rc = a/cos(180/n);  r = bit_d/2;
    translate([0, 0, -EPS]) linear_extrude(thick + 2*EPS) {
        polygon(a6_80_ngon(n, 2*a));
        if (dogbone) for (j = [0:n - 1]) let(ang = (j + 0.5)*360/n)
            translate((rc - (r - 0.05))*[cos(ang), sin(ang)]) circle(d=bit_d, $fn=32);   // centre in the hole
    }
}

// One wedge in its flat's frame (flat normal +x), point at z=zp. Inner face on x=x0, outer face leaning out at slope.
module a6_80_wedge(af=AF, gap=GAP, thick=THICK, ww=WW, wt=WT, head=HEAD, lip=LIP, slope=WEDGE_SLOPE,
                   squeeze=SQUEEZE, clr=CLR, zp=0) {
    x0 = af/2 + clr;  th = gap + squeeze;  tp = th - slope*thick;  zb = zp + thick;
    hull() {
        translate([x0, -wt/2, zp]) cube([tp, wt, EPS]);
        translate([x0, -ww/2, zb - EPS]) cube([th, ww, EPS]);
    }
    translate([x0, -ww/2, zb]) cube([af/2 + gap + lip - x0, ww, head]);
}

module wheel_wedged_faceted_shaft(n=N, af=AF, gap=GAP, disc_d=DISC_D, thick=THICK, ww=WW, wt=WT, head=HEAD, lip=LIP,
        below=BELOW, above=ABOVE, slope=WEDGE_SLOPE, squeeze=SQUEEZE, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    drive = (2*clr + squeeze)/slope;            // axial travel from rest to home
    th = gap + squeeze;  tp = th - slope*thick; // wedge thickness at head and point
    flat = af*tan(180/n);  eflat = (af + 2*gap)*tan(180/n);
    lift = below + thick + above + 2;           // the wheel clears the shaft's top at POSE 1
    zw = drive + 2*lift*POSE;  zd = lift*POSE;  // wedge point, wheel back face
    nw = floor(n/2);
    assert(POSE >= 0 && POSE <= 1);
    assert(n % 2 == 0, "alternate flats need an even number of faces");
    assert(ww < flat - 1, "the wedge is wider than its flat");
    assert(tp >= 1.2, "the wedge's point is under three 0.4 mm lines");
    assert(gap > 2*clr, "no room for a wedge in the gap");
    assert(disc_d/2 - (af/2 + gap)/cos(180/n) >= lip + 2, "the lips overhang the hub's rim");
    assert(thick + drive + head < thick + above, "the head stands above the shaft");

    module shaft() translate([0, 0, -below]) linear_extrude(below + thick + above) polygon(a6_80_ngon(n, af));
    module wheel() translate([0, 0, zd]) difference() {
        cylinder(d=disc_d, h=thick);
        a6_80_eye_cut(n, af, gap, thick, bit_d, dogbone);
    }
    module wedge(i) rotate([0, 0, i*360/nw])
        a6_80_wedge(af, gap, thick, ww, wt, head, lip, slope, squeeze, clr, zw);

    if (PART == "shaft" || PART == "all") shaft();
    if (PART == "wheel" || PART == "all") wheel();
    for (i = [0:nw - 1]) if (PART == str("wedge", i + 1) || PART == "all") wedge(i);

    // Analytic volumes. The wheel's ignores the dogbone bites (about 0.2 %) and uses the $fn polygon's area.
    ngon_a = function(ap) n*ap*ap*tan(180/n);
    v_shaft = ngon_a(af/2)*(below + thick + above);
    v_wheel = (0.5*$fn*(disc_d/2)^2*sin(360/$fn) - ngon_a(af/2 + gap))*thick;
    v_wedge = thick/6*(tp*wt + 4*(tp + th)/2*(wt + ww)/2 + th*ww) + (af/2 + gap + lip - af/2 - clr)*ww*head;
    names = [for (i = [1:nw]) str("wedge", i)];
    q = function(s) str("\"", s, "\"");
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"shaft\",\"wheel\"", join_(names, function(s) str(",", q(s))), "],",
        "\"bear\":[", join_(names, function(s) str(s == names[0] ? "" : ",", "[", q(s), ",\"shaft\"],[", q(s), ",\"wheel\"]")), "],",
        "\"moves\":[\"wheel\"", join_(names, function(s) str(",", q(s))), "],\"stays\":[\"shaft\"],",
        "\"clr\":", clr, ",\"print\":{\"shaft\":\"+z\",\"wheel\":\"+z\"", join_(names, function(s) str(",", q(s), ":\"-z\"")),
        "},\"bought\":[],\"analytic\":{\"shaft\":", v_shaft, ",\"wheel\":", v_wheel,
        join_(names, function(s) str(",", q(s), ":", v_wedge)), "}}"));
    if (EMIT) echo("DERIVED", str("scale=", SCALE, " af=", af, " flat=", flat, " eye_af=", af + 2*gap, " eye_flat=", eflat,
        " wedges=", nw, "/", n, " wedge_thick head/point=", th, "/", tp, " width head/point=", ww, "/", wt,
        " drive_to_home=", drive, " lip_gap_at_rest=", drive, " squeeze_home=", squeeze,
        " eye_edge_gap=", clr/sqrt(1 + slope*slope), " lift=", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", thick, "}"));
}
function join_(v, f, i=0) = i >= len(v) ? "" : str(f(v[i]), join_(v, f, i + 1));

wheel_wedged_faceted_shaft(EMIT=true);
