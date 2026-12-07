// A5-07 Annular snap / bead: complete cup and full-ring lid; dimensions in mm.
// Load: axial lid withdrawal loads the bead's upper annular face against the lip underside;
// the skirt carries hoop tension. No seal or anti-rotation feature is claimed.
// Source: web/model.js defaults and INDEX.md A5-07; no library needed for turned profiles.
// MEASURED: nothing. All source dimensions retained; CLR 0.20 per face is UNVERIFIED.
// Choice: POSE shows assisted release: expand, lift, relax (reverse for assembly).
// Expansion is a schematic uniform radial stretch of the lid, not an elastic/force solution.
// Chosen expansion adds CLR beyond the retaining overlap; travel is the page's 32 mm range.
// PETG: cup base down (+z); lid crown down (-z). Export parts separately at POSE=0.
// The 0.8 mm lip underside and inward bead are short unsupported ledges; inspect cooling,
// seam and elephant foot. Snap force, hoop strain tolerance, fatigue and creep need a coupon.
RADIUS = 16;        // mm cup outside radius below lip
HEIGHT = 18;        // mm cup height
WALL = 2.4;         // mm cup and lid shell thickness
BASE = 3;           // mm cup floor thickness
CROWN = 3;          // mm lid crown thickness
LIP = 0.8;          // mm outward lip projection and upper chamfer height
LIP_H = 2;          // mm lip axial height
BEAD_H = 2;         // mm lid bead axial height
LEAD = 1;           // mm bead entry chamfer height
CLR = 0.20;         // mm per-face clearance, UNVERIFIED
TRAVEL = 32;        // mm lid withdrawal, chosen from source open control maximum
FACETS = 96;        // count circumferential segments, as in source
PART = "all";       // cup | lid | all | none
POSE = 0;           // fraction 0 seated; 0..0.25 expand; 0.25..0.75 lift; 0.75..1 relax

module annular_snap_lid(radius=RADIUS, height=HEIGHT, wall=WALL, base=BASE,
        crown=CROWN, lip=LIP, lip_h=LIP_H, bead_h=BEAD_H, lead=LEAD,
        clr=CLR, travel=TRAVEL, facets=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    ri = radius-wall;
    lip_r = radius+lip;
    cavity = lip_r+clr;
    throat = radius+clr;
    ro = cavity+wall;
    top = height+clr;
    lip_z = height-lip_h;
    bead_top = lip_z-clr;
    bottom = bead_top-bead_h;
    overlap = lip_r-throat;
    expand = overlap+clr;
    clamp = function(x) max(0,min(1,x));
    stretch = expand * min(clamp(POSE/0.25), clamp((1-POSE)/0.25));
    lift = travel * clamp((POSE-0.25)/0.5);
    radial_scale = (throat+stretch)/throat;
    assert(POSE >= 0 && POSE <= 1, "POSE must be 0..1");
    assert(PART == "all" || PART == "none" || PART == "cup" || PART == "lid", "Unknown PART");
    assert(clr > 0 && overlap > 0, "Need clearance and positive retaining overlap");
    assert(ri > 0 && min(wall,base,crown) >= 1.2, "Shell too thin or cup closed");
    assert(lip_h > lip && lead > 0 && lead < bead_h && bottom > base, "Invalid lip/bead profile");
    assert(travel > height+clr-bottom, "Lid must clear lip before relaxing");
    assert(facets >= 32, "Use at least 32 facets");

    // Each axis-touching turned profile is clipped to a solid as required by SCAD-JOB.
    // A single polygon per part avoids coplanar floor/ring and crown/ring seams.
    module turned(points) intersection() {
        rotate_extrude($fn=facets) polygon(points);
        cube(10000, center=true);
    }
    if (PART == "cup" || PART == "all")
        turned([[0,0], [radius,0], [radius,lip_z], [lip_r,lip_z],
            [lip_r,height-lip], [radius,height], [ri,height], [ri,base], [0,base]]);
    if (PART == "lid" || PART == "all")
        translate([0,0,lift]) scale([radial_scale,radial_scale,1])
            turned([[ro,bottom], [ro,top+crown], [0,top+crown], [0,top],
                [cavity,top], [cavity,bead_top], [throat,bead_top],
                [throat,bottom+lead], [cavity,bottom]]);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"cup\",\"lid\"],\"bear\":[[\"cup\",\"lid\"]],",
        "\"moves\":[\"lid\"],\"stays\":[\"cup\"],\"clr\":",clr,
        ",\"print\":{\"cup\":\"+z\",\"lid\":\"-z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("cup_d=",2*radius," lip_d=",2*lip_r,
        " cavity_d=",2*cavity," throat_d=",2*throat," lid_d=",2*ro,
        " seated_height=",top+crown," overlap=",overlap," radial_release=",expand,
        " hoop_expansion_fraction=",expand/throat," stretch=",stretch," lift=",lift,
        " travel=",travel," seated_radial_gap=",clr," bead_lip_gap=",lip_z-bead_top,
        " rim_crown_gap=",top-height," fit_verified=0 force_modelled=0"));
}
annular_snap_lid(EMIT=true);
