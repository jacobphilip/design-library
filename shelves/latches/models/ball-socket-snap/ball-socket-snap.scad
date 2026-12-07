// L2-07 ball-and-socket snap, an enlarged LEGO Technic-style hoop socket. mm. 2026-10-20.
// Three prints: the socket cup (spherical cavity, continuous hoop mouth) and the ball on its pull stem, split
// through the pull axis into ball_a and ball_b, glued face to face. Load: a pull +z on the stem; the ball's
// upper flank bears on the cavity above its equator and the mouth bore, so the hoop must grow in DIAMETER to let
// the equator pass. Ball, stem, centre height, MOUTH_T, body and pull are web/model.js's P, 2026-10-20.
// CHOSEN, not from the page: MOUTH_R 7.7 (page default 6.0, slider 5.8-8.5). 6.0 means 33 % hoop strain, which
// a PETG hoop can't take; 7.7 leaves a 0.3 mm radial undercut at 3.9 % strain, a PETG yield figure I did not check.
// The mouth sits where the cavity sphere narrows to MOUTH_R, so the seated ball is CLR from the cup all round
// (the page's mouth at z 18 let the ball rattle). Glue for the halves (CA or solvent) and the split are chosen.
// The cup is drawn opened by carving the ball's CLR offset at each pose, not an elastic solve; no force. So the
// MANIFEST declares it flexing (moves) until the ball clears, then held (stays) from release_at to 1.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED. No library. POSE 0 seated (the click), 1 pulled out PULL.
// Print (PETG): cup base down (+z), the cavity roof is 20 deg off vertical at worst; seam at the back, off the
// mouth. Ball halves flat face down (a: +y, b: -y) so each is a dome with no overhang. Sand the glue seam flush
// where it crosses the equator: that line rubs the hoop. Watch elephant foot on the halves' flat edge.
BALL_R = 8;          // mm ball radius
CENTRE = 12;         // mm ball centre above the cup's base, seated
MOUTH_R = 7.7;       // mm relaxed mouth (hoop) radius, CHOSEN, see the header
MOUTH_T = 3;         // mm hoop height (z)
BODY_R = 11;         // mm cup outside radius
BASE = 3;            // mm minimum floor under the cavity
STEM_R = 2.5;        // mm pull-stem radius
STEM_L = 14;         // mm stem length above the ball's top
PULL = 24;           // mm ball travel at POSE 1
CLR = 0.20;          // mm clearance per face, UNVERIFIED
FN = 64;             // facets on every round; ball and cavity share it so their facets stay parallel
PART = "all";        // cup | ball_a | ball_b | all | none
POSE = 0;            // 0 seated, 1 pulled out PULL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module ball_socket_snap(ball_r=BALL_R, centre=CENTRE, mouth_r=MOUTH_R, mouth_t=MOUTH_T, body_r=BODY_R, base=BASE,
        stem_r=STEM_R, stem_l=STEM_L, pull=PULL, clr=CLR, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    rc = ball_r + c;                                               // cavity radius
    h_m = sqrt(rc * rc - mouth_r * mouth_r);                       // mouth's lower edge above the centre
    z_m = centre + h_m;                                            // where the cavity narrows to the mouth
    z_top = z_m + mouth_t;                                         // cup top
    d = pull * POSE;
    zb = centre + d;                                               // ball centre now
    gap = function(z) max(0, z_m - z, z - z_top);                  // distance from z to the hoop band
    needed = gap(zb) >= ball_r ? 0 : sqrt(ball_r * ball_r - gap(zb) * gap(zb));
    mouth_now = max(mouth_r, needed + c);
    released = zb - rc >= z_top;
    overlap_at = (z_top + h_m - centre) / pull;                    // insertion 1 to 0: the ball meets the rim
    click_at = 0;
    release_at = (z_top + rc - centre) / pull;                     // the ball's CLR sphere clears the cup top
    undercut = ball_r - mouth_r;
    strain = undercut / mouth_r;                                   // relaxed mouth to the ball's equator
    h0 = sqrt(ball_r * ball_r - stem_r * stem_r);                  // stem meets the ball
    assert(POSE >= 0 && POSE <= 1);
    assert(undercut > c, "no undercut: a false click");
    assert(centre - rc >= base, "cavity breaks the floor");
    assert(body_r - rc >= 2, "cup wall under 2 mm where the ball's equator passes");
    assert(stem_r + c < mouth_r, "stem rubs the mouth");
    assert(centre + pull - rc > z_top, "PULL does not clear the ball from the cup");

    module cup() difference() {
        cylinder(r=body_r, h=z_top, $fn=fn);
        translate([0, 0, centre]) sphere(r=rc, $fn=fn);
        translate([0, 0, z_m - 0.5]) cylinder(r=mouth_r, h=mouth_t + 1.5, $fn=fn);
        // The hoop opened just enough: the ball's CLR offset where it is now. Below the seated equator it lies
        // inside the cavity already, so only the roof and the mouth are carved.
        if (d > 0 && !released) translate([0, 0, zb]) sphere(r=rc, $fn=fn);
    }
    module ball() translate([0, 0, zb]) union() {
        sphere(r=ball_r, $fn=fn);
        translate([0, 0, h0 - 0.5]) cylinder(r=stem_r, h=ball_r + stem_l - h0 + 0.5, $fn=fn / 2);
    }
    big = 4 * (ball_r + stem_l + pull + z_top);
    module half(s) intersection() { ball(); translate([-big / 2, s > 0 ? 0 : -big, -big / 2]) cube(big); }
    if (PART == "cup" || PART == "all") cup();
    if (PART == "ball_a" || PART == "all") half(1);
    if (PART == "ball_b" || PART == "all") half(-1);

    // Analytic volumes, seated: the cup's cylinder less the cavity below the mouth and the bore; half the ball
    // and the stem outside it (the cap of the ball above h0 lies inside the stem).
    capv = function(r, hc) PI * hc * hc * (3 * r - hc) / 3;
    v_cup = PI * body_r * body_r * z_top - (4 / 3 * PI * rc * rc * rc - capv(rc, rc - h_m))
        - PI * mouth_r * mouth_r * mouth_t;
    v_half = (4 / 3 * PI * pow(ball_r, 3) + PI * stem_r * stem_r * (ball_r + stem_l - h0) - capv(ball_r, ball_r - h0)) / 2;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"cup\",\"ball_a\",\"ball_b\"],",
        "\"bear\":[[\"cup\",\"ball_a\"],[\"cup\",\"ball_b\"],[\"ball_a\",\"ball_b\"]],",
        "\"moves\":[\"ball_a\",\"ball_b\",\"cup\"],\"stays\":[\"cup\"],",
        "\"motion_windows\":{\"cup_moves\":[0,", release_at, "],\"cup_stays\":[[", release_at, ",1]]},",
        "\"print\":{\"cup\":\"+z\",\"ball_a\":\"+y\",\"ball_b\":\"-y\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"cup\":", v_cup, ",\"ball_a\":", v_half, ",\"ball_b\":", v_half, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " ball_d=", 2 * ball_r, " mouth_d=", 2 * mouth_r,
        " undercut_radial=", undercut, " interference_diametral=", 2 * undercut, " hoop_strain=", strain,
        " passage_strain=", rc / mouth_r - 1, " mouth_z=", z_m, " cup_top=", z_top, " cup_d=", 2 * body_r,
        " ball_z=", zb, " pull=", d, " mouth_now_d=", 2 * mouth_now, " released=", released ? 1 : 0,
        " overlap_at=", overlap_at, " click_at=", click_at, " release_at=", release_at, " false_click=", undercut > c ? 0 : 1,
        " fit_verified=0 strain_allowance_verified=0 force_modelled=0"));
}
ball_socket_snap(EMIT=true);
