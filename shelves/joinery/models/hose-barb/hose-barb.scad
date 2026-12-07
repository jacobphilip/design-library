// A5-22 three-barb hose fitting (M89): printed body, bought soft hose and hose clamp. mm. 2026-10-19.
// Load: the hose pulls off toward +z (the tip); each crest's rootward shoulder resists it, and the clamp over
// the neck squeezes the hose onto the root. The hose wall on the crests and under the clamp is the seal.
// No library: one revolved polygon per solid. Proportions are web/model.js's P and derive() (2026-09-17).
// MEASURED: nothing. Hose and clamp are bought envelopes (SOLID-SPEC): the hose is drawn as the page draws it,
// sitting on the crests unstretched (page clr 0), held DRAW_CLR off them; a real hose is chosen with a free bore
// at or under the 13.6 root so it stretches over the crests. CHOSEN, not from the page: RISE (below), the clamp
// as a DIN 3017 worm-drive envelope (9 mm band, 1 mm band, 8 x 8 housing) over the neck, LIFT = page's open max.
// Departure: the page's shoulders are square, a 1.2 mm ledge printed flange-down. RISE 1.4 slopes each shoulder
// 40.6 deg from vertical so it self-supports; -D RISE=0 gives the page's square shoulder (Gate 7 will flag it).
// POSE: 0 hose and clamp on, 1 both withdrawn LIFT along +z. The rigid hose does not stretch over the crests.
// Seal and pull-off force are untested; the page claims no pressure rating and neither does this file.
// Print (PETG): flange down (+z), bore vertical, no support. The 2.3 mm root wall must be solid perimeters
// (6 walls at 0.4) or it weeps along the layers. Watch the crest edges and the seam; the bore is a 9 mm
// vertical hole. Bending across the layers splits an upright fitting: do not lever on it.
CREST_D = 16;        // mm barb crest diameter
BARB = 1.2;          // mm radial barb height, crest to root
BORE_D = 9;          // mm flow bore
PITCH = 6;           // mm barb pitch
COUNT = 3;           // barbs
NECK = 6;            // mm root-diameter neck between the flange and the first barb
TIP = 3;             // mm root-diameter tip past the last barb
FLANGE_R = 11;       // mm flange radius
FLANGE_T = 3;        // mm flange thickness
RISE = 1.4;          // mm axial run of each rootward shoulder (CHOSEN; page 0, a square shoulder)
CLR = 0;             // mm crest-to-hose gap per face; the page's 0 is crest contact (a seal needs hose stretch)
HOSE_T = 2.5;        // mm hose wall
HOSE_L = 36;         // mm hose drawn
CLAMP_W = 9;         // mm clamp band width (DIN 3017 W1 envelope, CHOSEN)
CLAMP_BAND = 1;      // mm clamp band radial thickness, envelope
CLAMP_HOUSING = 8;   // mm screw-housing envelope, square
CLAMP_Z = 3.5;       // mm clamp band's lower edge, over the neck (CHOSEN)
LIFT = 40;           // mm hose and clamp travel at POSE 1 (the page's open max)
DRAW_CLR = 0.05;     // mm bought envelopes held off what they touch
PART = "all";        // body | hose | clamp | all | none
POSE = 0;            // 0 hose on and clamped, 1 hose and clamp withdrawn LIFT along +z
FACETS = 96;

// The body's half-section as [r, z]: flange, neck, COUNT barbs (shoulder up over RISE, long taper down), tip, bore.
function hose_barb_profile(crest, root, bore_r, pitch, count, neck, tip, flange_r, flange_t, rise) =
    let(start = flange_t + neck, top = start + count*pitch + tip) concat(
    [[bore_r, 0], [flange_r, 0], [flange_r, flange_t], [root, flange_t], [root, start]],
    [for (i = [0:count - 1], p = [[crest, start + i*pitch + rise], [root, start + (i + 1)*pitch]]) p],
    [[root, top], [bore_r, top]]);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module a5_22_hose_barb(crest_d=CREST_D, barb=BARB, bore_d=BORE_D, pitch=PITCH, count=COUNT, neck=NECK, tip=TIP,
        flange_r=FLANGE_R, flange_t=FLANGE_T, rise=RISE, clr=CLR, hose_t=HOSE_T, hose_l=HOSE_L, clamp_w=CLAMP_W,
        clamp_band=CLAMP_BAND, clamp_housing=CLAMP_HOUSING, clamp_z=CLAMP_Z, lift=LIFT, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    crest = crest_d/2;  root = crest - barb;  bore_r = bore_d/2;
    start = flange_t + neck;  end = start + count*pitch;  top = end + tip;
    gap = max(clr, draw_clr);                       // hose bore off the crests
    hi = crest + gap;  ho = hi + hose_t;            // hose bore and outside radii
    hose_z = flange_t + draw_clr;                   // hose end held off the flange top
    clamp_in = ho + draw_clr;
    up = lift*POSE;
    wall = root - bore_r;
    sec = hose_barb_profile(crest, root, bore_r, pitch, count, neck, tip, flange_r, flange_t, rise);
    assert(POSE >= 0 && POSE <= 1);
    assert(rise >= 0 && rise < pitch, "shoulder runs past the pitch");
    assert(wall >= 2, "root wall under 2 mm (the page's warning)");
    assert(flange_r > ho, "flange smaller than the hose: no stop");
    assert(clamp_z > flange_t + draw_clr && clamp_z + clamp_w < hose_z + hose_l, "clamp off the hose");
    assert(lift > top - hose_z, "LIFT leaves the hose on the tip");

    if (PART == "body" || PART == "all") rotate_extrude() polygon(sec);
    if (PART == "hose" || PART == "all") translate([0, 0, hose_z + up])
        rotate_extrude() polygon([[hi, 0], [ho, 0], [ho, hose_l], [hi, hose_l]]);
    if (PART == "clamp" || PART == "all") translate([0, 0, clamp_z + up]) union() {
        rotate_extrude() polygon([[clamp_in, 0], [clamp_in + clamp_band, 0], [clamp_in + clamp_band, clamp_w],
            [clamp_in, clamp_w]]);
        translate([clamp_in + clamp_band/2, -clamp_housing/2, (clamp_w - clamp_housing)/2])
            cube([clamp_housing, clamp_housing, clamp_housing]);
    }

    // Body volume by hand: the revolved section as a sum of frustums under each edge.
    v_body = abs(PI/3*sum_([for (i = [0:len(sec) - 1]) let(a = sec[i], b = sec[(i + 1) % len(sec)])
        (b[1] - a[1])*(a[0]*a[0] + a[0]*b[0] + b[0]*b[0])]));
    // 2026-11-01: clr_why, for Gate 0 (a clr under 0.10 mm says why). At the default the clr is DRAW_CLR (page CLR 0, header).
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"hose\",\"clamp\"],",
        "\"bear\":[[\"body\",\"hose\"],[\"hose\",\"clamp\"]],\"moves\":[\"hose\",\"clamp\"],\"stays\":[\"body\"],",
        "\"print\":{\"body\":\"+z\"},\"bought\":[\"hose\",\"clamp\"],\"clr\":", gap, ",",
        "\"clr_why\":\"The page clr is 0, crest contact: clr is DRAW_CLR, the bought hose drawn on the crests unstretched and held just off them, and a real hose is chosen with a bore at or under the root so it stretches over the crests.\",",
        "\"analytic\":{\"body\":", v_body, "}}"));
    if (EMIT) echo("DERIVED", str("crest_d=", 2*crest, " root_d=", 2*root, " bore_d=", bore_d, " root_wall=", wall,
        " shoulder_deg_from_axis=", atan2(barb, rise), " taper_deg_from_axis=", atan2(barb, pitch - rise),
        " barb_zone=", start, "..", end, " length=", top, " hose_bore_drawn=", 2*hi, " hose_od_drawn=", 2*ho,
        " hose_on_barbs=", top - hose_z, " clamp_z=", clamp_z, "..", clamp_z + clamp_w, " neck_gap_under_clamp=",
        hi - root, " flow_area_mm2=", PI*bore_r*bore_r, " lift=", up, " v_body=", v_body,
        " seal_verified=0 pressure_tested=0"));
}
function sum_(v, i=0) = i >= len(v) ? 0 : v[i] + sum_(v, i + 1);
a5_22_hose_barb(EMIT=true);
