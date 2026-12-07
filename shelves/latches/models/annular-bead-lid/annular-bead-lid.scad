// L2-05 annular bead / hoop snap: a round tub with an external bead at its mouth, and a lid with a skirt and
// an internal retaining lip. mm. 2026-10-20. Load: the lid pulls +Z; the lip's upper face bears on the
// bead's lower ramp. It does not seal and does not stop rotation. No library: rotate_extrude() only.
// Sizes are web/model.js's P (Ø36 coupon, 0.8 bead, 2.4 walls), a teaching size, not a measured tub.
// CHOSEN here, not on the page: the lower ramp runs LEAD_LO = 1.0 mm (page: 0.8, a 45° face) so it prints
// at 39° from vertical, and the lip's upper face is chamfered parallel to it, CLR off, so the land bears
// face on face (the page's flat lip top is a 0.8 mm downward ledge when the lid prints crown-down).
// Motion, as the page draws it: POSE 0-GROW_END scales the lid radially until the lip clears the bead
// (uniform hoop growth standing in for the local peel), then it lifts TRAVEL. Rebound is not modelled.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (lip bore, cavity, crown, land). Snap force, strain
// and the click are unmeasured; the lip must open 0.6 mm (3.3 %; drawn 0.8, 4.4 %), near PETG's limit for
// a full hoop: a real peel opens one side first. Print (PETG): tub on its floor (+z); lid crown-down (-z), so the
// chamfered land faces down at 39° and the skirt is all walls. Watch elephant foot on the lid crown edge
// and the bead ramp's surface; a printed hoop is a geometry coupon, the real tub is moulded PP or PE.
R = 18;              // mm tub outside radius below the bead
WALL = 2.4;          // mm tub wall and lid skirt wall
H = 20;              // mm tub height, floor to mouth
BASE = 2.4;          // mm tub floor
BEAD = 0.8;          // mm bead radial height
BEAD_H = 2.4;        // mm bead axial length, at the mouth
LEAD = 0.8;          // mm upper (closing) ramp, axial and radial run
LEAD_LO = 1.0;       // mm lower (retaining) ramp, axial run; CHOSEN, page 0.8
LIP_H = 2.2;         // mm lip depth below the land
CROWN = 2.6;         // mm lid crown thickness
CLR = 0.20;          // mm clearance per face, UNVERIFIED
TRAVEL = 12;         // mm lid lift at POSE 1
GROW_END = 0.40;     // POSE where the hoop growth ends and the lift starts (page sExp)
$fn = 96;            // facets round the hoop
PART = "all";        // tub | lid | all | none
POSE = 0;            // 0 seated, GROW_END lip clear of the bead, 1 lid lifted TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module annular_bead_lid(r=R, wall=WALL, h=H, base=BASE, bead=BEAD, bead_h=BEAD_H, lead=LEAD, lead_lo=LEAD_LO,
        lip_h=LIP_H, crown=CROWN, clr=CLR, travel=TRAVEL, grow_end=GROW_END, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    rb = r + bead;                                   // bead crest
    z0 = h - bead_h;                                 // foot of the lower ramp
    slope = lead_lo / bead;                          // dz/dr of the lower ramp
    dz = c * sqrt(bead * bead + lead_lo * lead_lo) / bead;   // vertical offset giving CLR normal to the ramp
    r_lip = r + c;                                   // lip bore
    r_cav = rb + c;                                  // skirt bore above the lip
    r_out = r_cav + wall;
    land = function(rr) z0 - dz + slope * (rr - r); // the lip's chamfered upper face
    z_lip = land(r_lip);
    z_ch = land(r_cav);
    z_bot = z0 - c - lip_h;                          // lip and skirt bottom (page: zLip - lipH)
    z_top = h + c + crown;
    k_full = (r_lip + bead) / r_lip;                 // radial scale that opens the lip bore to r_cav
    k = 1 + (k_full - 1) * clamp(POSE / grow_end);
    lift = travel * clamp((POSE - grow_end) / (1 - grow_end));
    assert(POSE >= 0 && POSE <= 1);
    assert(z0 + lead_lo <= h - lead, "bead ramps overrun the bead");
    assert(z_ch < z_top - crown, "the land runs into the crown");
    assert(z_bot + travel > h + c, "TRAVEL does not lift the lip off the tub");

    tub_pts = [[0, 0], [r, 0], [r, z0], [rb, z0 + lead_lo], [rb, h - lead], [r, h], [r - wall, h],
        [r - wall, base], [0, base]];
    lid_pts = [[r_lip, z_bot], [r_out, z_bot], [r_out, z_top], [0, z_top], [0, z_top - crown],
        [r_cav, z_top - crown], [r_cav, z_ch], [r_lip, z_lip]];
    // Each profile touches the axis, so a lone rotate_extrude is wrapped to export watertight.
    module lathe(pts) intersection() { rotate_extrude() polygon(pts); cube(1e4, center=true); }
    module tub() lathe(tub_pts);
    module lid() translate([0, 0, lift]) scale([k, k, 1]) lathe(lid_pts);
    if (PART == "tub" || PART == "all") tub();
    if (PART == "lid" || PART == "all") lid();

    // Analytic volumes at rest: Pappus on each closed (r, z) profile, the true circle (facets lose 0.07 %).
    function rev(p) = let(n = len(p)) abs(PI / 3 * [for (i = [0:n - 1]) let(a = p[i], b = p[(i + 1) % n])
        (a[0] + b[0]) * (a[0] * b[1] - b[0] * a[1])] * [for (i = [0:n - 1]) 1]);
    v_tub = rev(tub_pts);
    v_lid = rev(lid_pts);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tub\",\"lid\"],\"bear\":[[\"tub\",\"lid\"]],",
        "\"moves\":[\"lid\"],\"stays\":[\"tub\"],\"print\":{\"tub\":\"+z\",\"lid\":\"-z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"tub\":", v_tub, ",\"lid\":", v_lid, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " capture=", bead - c, " lip_bore=", 2 * r_lip,
        " bead_od=", 2 * rb, " lid_od=", 2 * r_out, " land_deg_from_axis=", atan(bead / lead_lo),
        " hoop_strain=", bead / r_lip, " k_full=", k_full, " k=", k, " lift=", lift,
        " axial_clear=", lift - bead_h - c - lip_h, " overlap_at=", grow_end * (bead - c) / bead,
        " click_at=0 fit_verified=0 force_modelled=0"));
}
annular_bead_lid(EMIT=true);
