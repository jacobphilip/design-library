// L2-15 C-clip snap (LEGO wheel-on-axle, printer paper-path roller). mm. 2026-10-20.
// Two prints: the C clip, laid flat, and its shaft. Load: radial, in the plane of the C, toward the mouth;
// the shaft bears on the mouth's two inner corners, which sit closer together (MOUTH) than the shaft's Ø.
// The bore is a running fit and carries nothing at rest. Axial location is a different shoulder: not here.
// Geometry and defaults are web/model.js's derive() and pieces(), 2026-10-18. No library. Each jaw turns
// about its spine junction (mid-wall, on the y axis) as a CHORD, as the page draws it; a real C ovalises.
// A hinge disc of Ø(T - 0.04) at each junction keeps the clip one body while the jaws turn.
// POSE 0-FLEX spreads the jaws to THETA_MAX, then the shaft leaves +X through the mouth by TRAVEL.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bore). Snap force and strain are unknown (page too).
// CHOSEN here, not on the page: the 0.4 mm chamfer on the shaft's bed end (elephant foot), the hinge disc.
// The mouth's ends are radial, as drawn; no lead-in is invented. The shaft may be a bought Ø12 rod instead.
// Print (PETG): clip flat (+z), its 4 mm thickness the build height, so every hoop line runs round the C;
// built upright the jaw roots split on a layer (the page's warning). Shaft upright (+z), chamfer down.
// Watch: the mouth corners' first layer (elephant foot narrows the mouth), and stringing in the bore.
SHAFT_R = 6;          // mm shaft radius (Ø12)
MOUTH = 8;            // mm relaxed mouth chord, at the bore; must stay under the shaft Ø or it holds nothing
T = 3.2;              // mm C wall (radial)
H = 4;                // mm clip thickness (z), the print height
SHAFT_L = 28;         // mm shaft length
CLR = 0.20;           // mm bore clearance per face, UNVERIFIED
THETA_MAX = 26;       // deg jaw spread at full stroke
FLEX = 0.62;          // POSE where the spread ends and the shaft starts to leave
TRAVEL = 20;          // mm shaft withdrawal along +X at POSE 1
CHAMFER = 0.4;        // mm 45° chamfer on the shaft's bed end
PART = "all";         // clip | shaft | all | none
POSE = 0;             // 0 shaft held, FLEX jaws spread, 1 shaft out through the mouth

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module c_clip_snap(shaft_r=SHAFT_R, mouth=MOUTH, t=T, h=H, shaft_l=SHAFT_L, clr=CLR, theta_max=THETA_MAX,
        flex=FLEX, travel=TRAVEL, chamfer=CHAMFER, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    ri = shaft_r + c;                                  // bore
    ro = ri + t;
    m0 = min(mouth, 1.7 * ri);
    g = asin(min(0.92, m0 / (2 * ri)));                // deg, half-angle of the mouth
    ym = (ri + ro) / 2;                                // jaw pivots at (0, ±ym)
    clamp = function(x) max(0, min(1, x));
    th = theta_max * clamp(POSE / flex);
    out = travel * clamp((POSE - flex) / (1 - flex));
    hold = m0 < 2 * shaft_r;
    lx = ri * cos(g); ly = ri * sin(g) - ym;           // upper mouth corner, from its pivot
    mouth_at = function(a) 2 * abs(lx * sin(a) + ly * cos(a) + ym);
    mouth_open = mouth_at(theta_max);
    // POSE at which the mouth first passes the bore Ø (the page's overlapAt)
    rr = sqrt(lx * lx + ly * ly);
    overlap_at = hold && abs(ri - ym) <= rr
        ? flex * clamp((asin((ri - ym) / rr) - atan2(ly, lx)) / theta_max) : 1;
    // Closest approach of a spread jaw's inner arc to the shaft's path (y), at full spread
    pass_y = min(ym + ri * sin(g + theta_max) - ym * cos(theta_max),
                 ym + ri * sin(90 + theta_max) - ym * cos(theta_max));
    rh = t / 2 - 0.02;                                 // hinge disc, just inside the wall at rest
    step = 1;                                          // deg per arc segment
    assert(POSE >= 0 && POSE <= 1);
    assert(hold, "mouth is not narrower than the shaft: the clip holds nothing");
    assert(mouth_open > 2 * ri, "full spread does not open the mouth past the bore");
    assert(pass_y > shaft_r, "a spread jaw is in the shaft's way out");

    arc = function(a0, a1) let(n = max(2, ceil(abs(a1 - a0) / step)))
        concat([for (i = [0:n]) let(a = a0 + (a1 - a0) * i / n) [ro * cos(a), ro * sin(a)]],
               [for (i = [n:-1:0]) let(a = a0 + (a1 - a0) * i / n) [ri * cos(a), ri * sin(a)]]);
    module about(y0, a) translate([0, y0]) rotate(a) translate([0, -y0]) children();

    module clip() linear_extrude(h, center=true) union() {
        polygon(arc(90, 270));                                      // spine
        about(ym, th) polygon(arc(g, 90));                          // upper jaw and lip
        about(-ym, -th) polygon(arc(-90, -g));                      // lower jaw and lip
        for (s = [1, -1]) translate([0, s * ym]) circle(r=rh, $fn=48);
    }
    module shaft() translate([out, 0, -shaft_l / 2]) union() {
        cylinder(h=chamfer, r1=shaft_r - chamfer, r2=shaft_r, $fn=120);
        translate([0, 0, chamfer]) cylinder(h=shaft_l - chamfer, r=shaft_r, $fn=120);
    }
    if (PART == "clip" || PART == "all") clip();
    if (PART == "shaft" || PART == "all") shaft();

    v_clip = (360 - 2 * g) / 360 * PI * (ro * ro - ri * ri) * h;
    r1 = shaft_r - chamfer;
    v_shaft = PI * shaft_r * shaft_r * (shaft_l - chamfer)
        + PI / 3 * chamfer * (r1 * r1 + r1 * shaft_r + shaft_r * shaft_r);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"clip\",\"shaft\"],\"bear\":[[\"clip\",\"shaft\"]],",
        "\"moves\":[\"clip\",\"shaft\"],\"stays\":[\"clip\",\"shaft\"],",
        "\"motion_windows\":{\"clip_moves\":[0,", flex, "],\"clip_stays\":[[", flex, ",1]],",
        "\"shaft_moves\":[", flex, ",1],\"shaft_stays\":[[0,", flex, "]]},",
        "\"print\":{\"clip\":\"+z\",\"shaft\":\"+z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"clip\":", v_clip, ",\"shaft\":", v_shaft, "}}"));
    if (EMIT) echo("DERIVED", str("bore=", 2 * ri, " shaft_d=", 2 * shaft_r, " fit_per_face=", c,
        " outer_d=", 2 * ro, " mouth_relaxed=", m0, " mouth_half_angle_deg=", g,
        " mouth_corner_overlap_per_side=", shaft_r - m0 / 2, " theta_deg=", th, " mouth_now=", mouth_at(th),
        " mouth_open=", mouth_open, " overlap_at=", overlap_at, " click_at=0 jaw_pass_y=", pass_y,
        " pass_margin=", pass_y - shaft_r, " out=", out, " holds=", hold ? 1 : 0,
        " fit_verified=0 force_modelled=0"));
}
c_clip_snap(EMIT=true);
