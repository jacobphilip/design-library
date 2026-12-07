// L2-17 dimple interference (Bic Cristal / Sharpie cap): internal warts in a cap snap under a bead on a barrel. mm.
// Two prints: a hollow barrel with its keeper bead, and a cap with two opposed internal warts at teaching size.
// Load: a pull +Z on the cap puts each wart's top (retention) face on the bead's lower face. The cap wall is the
// spring: it ovalises across the two warts so they ride over the bead (model H). Push -Z seats the cap's conical
// roof on the barrel's chamfered top end. Bead and wart are full-depth teaching lumps; a real wart is ~0.3 mm.
// From web/model.js: R 8, WALL 2.6, barrel z -8..24, bead 2.4 radial at z 14, wart 2.6 radial x 3.2 wide, mouth z 0,
// TRAVEL 16, GROW_END .4. CHOSEN here (not on the page): CAPTURE 0.6 radial (the page's 1.8 needs ~6 % hoop strain
// in a PETG cap; 0.6 needs ~1.8 %), two warts opposed (the page's half section draws four; two let the hoop
// ovalise), 45-degree lead-ins and a 60-degree retention face (so pull-off is harder than push-on), the 45-degree
// roof and the barrel's top chamfer (the axial seat), TIP_LAND. Bead and wart heights follow the angles.
// POSE: 0 seated; 0..GROW_END the cap grows radially (a uniform stand-in for local ovalising, as the page), then
// lifts TRAVEL. The released hoop stays grown. No library: rotate_extrude only.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (wart to bead, roof to chamfer). Snap and pull-off force unknown.
// Print (PETG): barrel upside down (-z), top end on the bed, so the bead's 45-degree lead-in is the only overhang.
// Cap mouth down (+z): the warts' 45-degree lead-ins and the 45-degree roof need no support. Hoop strain is in
// the layer plane. Watch elephant foot at the cap mouth; if it won't snap, drop CAPTURE before CLR.
R = 8;             // mm barrel outside radius
WALL = 2.6;        // mm barrel and cap wall
BARREL_Z0 = -8;    // mm barrel lower end
BARREL_TOP = 24;   // mm barrel upper end
TOP_CH = 1.2;      // mm 45-degree chamfer on the barrel's top outer edge (the axial seat)
BEAD = 2.4;        // mm bead radial height
BEAD_Z = 14;       // mm bead's lower root
BEAD_LAND = 0.4;   // mm bead crest land, axial
WART = 2.6;        // mm wart radial height
WART_W = 3.2;      // mm wart width, arc at the cap bore
TIP_LAND = 0.6;    // mm wart tip land, axial
N_WARTS = 2;       // warts, equally spaced
CAPTURE = 0.6;     // mm radial overlap of wart tip on bead crest, seated
LEAD = 45;         // deg lead-in faces, from the axis
RET = 60;          // deg retention faces, from the axis
CLR = 0.20;        // mm clearance per face, UNVERIFIED
TRAVEL = 16;       // mm cap lift at POSE 1
GROW_END = 0.40;   // POSE where the radial growth ends and the lift starts
FACETS = 96;       // facets per circle
PART = "all";      // barrel | cap | all | none
POSE = 0;          // 0 seated; GROW_END warts clear; 1 cap lifted TRAVEL
EPS = 0.5;         // mm wart root sunk into the cap wall

function dimple_cap_sum(v, i=0) = i >= len(v) ? 0 : v[i] + dimple_cap_sum(v, i + 1);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module dimple_cap(r=R, wall=WALL, barrel_z0=BARREL_Z0, barrel_top=BARREL_TOP, top_ch=TOP_CH, bead=BEAD,
        bead_z=BEAD_Z, bead_land=BEAD_LAND, wart=WART, wart_w=WART_W, tip_land=TIP_LAND, n_warts=N_WARTS,
        capture=CAPTURE, lead=LEAD, ret=RET, clr=CLR, travel=TRAVEL, grow_end=GROW_END, PART=PART, POSE=POSE,
        EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    ri = r - wall;                                         // barrel bore
    bead_o = r + bead;                                     // bead crest radius
    z_ret = function(rr) bead_z + (rr - r) / tan(ret);     // bead retention face, z at radius rr
    z_c0 = z_ret(bead_o);                                  // crest, lower corner
    z_c1 = z_c0 + bead_land;                               // crest, upper corner
    z_b1 = z_c1 + bead * tan(90 - lead);                   // lead-in root on the barrel
    rt = bead_o - capture;                                 // wart tip radius, seated
    r_in = rt + wart;                                      // cap bore
    r_out = r_in + wall;
    dz_ret = c / sin(ret);                                 // vertical offset giving CLR normal on the retention face
    z_w = function(rr) z_ret(rr) - dz_ret;                 // wart top face
    z_t0 = z_w(rt) - tip_land;                             // tip, lower corner
    z_wb = z_t0 - (r_in - rt) * tan(90 - lead);            // lead-in root on the cap wall
    z_apex = barrel_top + (r - top_ch) + c * sqrt(2);      // inner roof cone apex; cone z = z_apex - r
    z_roof = z_apex - r_in;                                // roof meets the bore
    z_top = z_apex + wall;                                 // flat top of the cap
    r_flat = wall * sqrt(2) - wall;                        // radius of that flat
    z_cone_o = z_apex + wall * sqrt(2) - r_out;            // outer cone meets the outer wall
    half = wart_w / (2 * r_in) * 180 / PI;                 // deg, half the wart's arc
    need = capture;                                        // radial growth before the tips clear the crest
    grow = (need + c) * clamp(POSE / grow_end);
    k = (rt + grow) / rt;                                  // cap scale in xy
    lift = travel * clamp((POSE - grow_end) / (1 - grow_end));
    overlap_at = grow_end * need / (need + c);
    strain = 1.067 * wall * 2 * need / pow(r_in + wall / 2, 2);   // thin ring, two opposed loads (Roark)
    play = dz_ret + c * sqrt(2);                           // axial float between the two seats
    axial_clear = z_t0 + travel - z_c1;                    // tip's lower corner above the crest at POSE 1
    assert(POSE >= 0 && POSE <= 1);
    assert(rt > r + 0.6, "wart tip rubs the barrel");
    assert(capture > c, "capture under CLR: a false click");
    assert(z_roof > z_w(r_in) + 0.4, "wart runs into the roof");
    assert(z_apex - bead_o > z_c1 + c && z_apex - r > z_b1 + c, "roof hits the bead");
    assert(z_wb > 0, "wart runs out of the cap mouth");
    assert(z_cone_o > 0 && r_flat > 0);
    assert(axial_clear > 0, "TRAVEL leaves the warts beside the bead");

    barrel_pts = [[ri, barrel_z0], [r, barrel_z0], [r, bead_z], [bead_o, z_c0], [bead_o, z_c1], [r, z_b1],
        [r, barrel_top - top_ch], [r - top_ch, barrel_top], [ri, barrel_top]];
    cap_pts = [[r_in, 0], [r_out, 0], [r_out, z_cone_o], [r_flat, z_top], [0, z_top], [0, z_apex], [r_in, z_roof]];
    wart_pts = [[rt, z_t0], [r_in, z_wb], [r_in, z_w(r_in)], [rt, z_w(rt)]];   // section to the bore, analytic
    wart_cut = [[rt, z_t0], [r_in + EPS, z_wb - EPS * tan(90 - lead)], [r_in + EPS, z_w(r_in + EPS)], [rt, z_w(rt)]];

    module barrel() rotate_extrude() polygon(barrel_pts);
    module cap() translate([0, 0, lift]) scale([k, k, 1]) intersection() {
        union() {
            rotate_extrude() polygon(cap_pts);
            for (i = [0:n_warts - 1]) rotate([0, 0, 360 * i / n_warts - half])
                rotate_extrude(angle=2 * half) polygon(wart_cut);
        }
        cube(1e4, center=true);
    }
    if (PART == "barrel" || PART == "all") barrel();
    if (PART == "cap" || PART == "all") cap();

    // Analytic volumes at rest, by Pappus: angle times the section's first moment about the axis (true circles).
    m = function(p) abs(dimple_cap_sum([for (i = [0:len(p) - 1]) let(a = p[i], b = p[(i + 1) % len(p)])
        (a[0] + b[0]) * (a[0] * b[1] - b[0] * a[1])]) / 6);
    v_barrel = 2 * PI * m(barrel_pts);
    v_cap = 2 * PI * m(cap_pts) + n_warts * (2 * half * PI / 180) * m(wart_pts);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"barrel\",\"cap\"],\"bear\":[[\"cap\",\"barrel\"]],",
        "\"moves\":[\"cap\"],\"stays\":[\"barrel\"],\"print\":{\"barrel\":\"-z\",\"cap\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"barrel\":", v_barrel, ",\"cap\":", v_cap, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " capture=", capture, " bead_crest_r=", bead_o,
        " wart_tip_r=", rt, " cap_bore_r=", r_in, " cap_od=", 2 * r_out, " cap_h=", z_top,
        " bead_h=", z_b1 - bead_z, " wart_h=", z_w(r_in) - z_wb, " axial_play=", play,
        " grow=", grow, " grow_needed=", need + c, " scale_xy=", k, " lift=", lift, " axial_clear=", axial_clear,
        " overlap_at=", overlap_at, " click_at=0 false_click=", capture - c <= 0 ? 1 : 0,
        " hoop_strain_est=", strain, " lead_deg=", lead, " ret_deg=", ret, " n_warts=", n_warts,
        " fit_verified=0 force=unknown"));
}
dimple_cap(EMIT=true);
