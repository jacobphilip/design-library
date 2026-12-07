// Lift-tab lid, L4-23; queued also as L4-09 (INDEX's L4-09 is a bolt snap).
// Full box coupon with a FRONT rim bead, matching the page's front catch; no seal claimed.
// Load +Z: lid lip's sloped upper land bears on bead's lower land; tab supplies pry torque.
// No library. MEASURED: nothing. Page defaults: 40 x 24 x 20 box, 2.4 wall/floor/lid,
// 14 x 10 tab, 32 degree pry, 55 degree opening. Full cavity restores the cutaway half.
// CHOSEN for PETG: 0.8 mm bead projection, 1.2 mm skirt, 6 mm skirt depth, 45 degree
// bead underside and lip retention land; these replace the teaching drawing's large square undercut.
// CLR is normal clearance on the sloped land and per-face elsewhere; all fits UNVERIFIED.
// POSE first rotates the front skirt as a chord about its root, then tilts the lid off the rear rim.
// Root overlap keeps the lid one body in preview; this is a flex illustration, not a strain solution.
// Print PETG: body floor down (+z); lid outside/top face down (-z). Retaining ramps grow at 45 deg.
// Watch root fatigue, elephant foot, and release force; prove fit before repeated service.
L = 40;             // mm box outside length, page
W = 24;             // mm box outside width, page
H = 20;             // mm box outside height, page
WALL = 2.4;         // mm wall and floor, page
LID_T = 2.4;        // mm lid plate thickness, page
BEAD = 0.8;         // mm outward projection, chosen small printable undercut
BEAD_H = 2.4;       // mm bead height, page
SKIRT = 1.2;        // mm front skirt thickness, chosen flexible coupon
DEPTH = 6;          // mm skirt below lid underside, chosen
TAB = 14;           // mm lift tab projection, page
TAB_W = 10;         // mm lift tab width, page
ROOT = 0.8;         // mm root overlap for chord flex illustration, chosen
CLR = 0.20;         // mm per-face clearance, UNVERIFIED
PRY = 32;           // deg maximum skirt chord rotation, page
OPEN = 55;          // deg lid opening, page
PEEL_END = 0.40;    // fraction of stroke used to pry, page
PART = "all";       // body | lid | all | none
POSE = 0;           // fraction: 0 snapped shut, 1 peeled open

module lift_tab_lid(l=L, w=W, h=H, wall=WALL, lid_t=LID_T, bead=BEAD,
        bead_h=BEAD_H, skirt=SKIRT, depth=DEPTH, tab=TAB, tab_w=TAB_W,
        root=ROOT, clr=CLR, pry=PRY, open=OPEN, peel_end=PEEL_END,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;
    zl = h+c;
    zt = zl+lid_t;
    x0 = l+c;
    x1 = l+bead+c;
    x2 = x1+skirt;
    zb = h-bead_h;
    // Land z=x-l+zb; offset down by c*sqrt(2) gives c normal clearance.
    lip_in = zb+c-c*sqrt(2);
    lip_out = lip_in+bead;
    bottom = zl-depth;
    phi = pry*min(1, POSE/peel_end);
    theta = open*max(0, (POSE-peel_end)/(1-peel_end));
    clear_deg = atan2(bead, zt-lip_in);
    assert(POSE>=0 && POSE<=1 && peel_end>0 && peel_end<1);
    assert(c>0 && bead>c && bead_h>=2*bead);
    assert(l>2*wall && w>2*wall && h>wall && tab_w<=w);
    assert(skirt>=1.2 && root>0 && root<lid_t && bottom<lip_in);
    assert(pry>clear_deg && pry<45 && open<=60);
    assert(PART=="body" || PART=="lid" || PART=="all" || PART=="none");

    module xz(width) translate([0,width/2,0]) rotate([90,0,0])
        linear_extrude(height=width) children();
    module pivot(x,z,a) translate([x,0,z]) rotate([0,-a,0])
        translate([-x,0,-z]) children();
    module body() union() {
        difference() {
            translate([0,-w/2,0]) cube([l,w,h]);
            translate([wall,-w/2+wall,wall]) cube([l-2*wall,w-2*wall,h]);
        }
        // Embed 0.05 mm in front wall: never an edge-only union.
        xz(w) polygon([[l-0.05,zb],[l,zb],[l+bead,zb+bead],
            [l+bead,h-bead],[l,h],[l-0.05,h]]);
    }
    module lid() pivot(0,zt,theta) union() {
        // Same polygon coordinates as the flex root avoid mixed-precision seams.
        xz(w) polygon([[0,zl],[x1,zl],[x1,zt],[0,zt]]);
        pivot(x1,zt,phi) union() {
            xz(w) polygon([[x1-root,zt],[x2,zt],[x2,bottom],
                [x0,bottom],[x0,lip_in],[x1,lip_out],
                [x1,zl],[x1-root,zl]]);
            translate([x2-0.05,-tab_w/2,zl]) cube([tab+0.05,tab_w,lid_t]);
        }
    }
    if (PART=="body" || PART=="all") body();
    if (PART=="lid" || PART=="all") lid();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lid\"],\"bear\":[[\"body\",\"lid\"]],",
        "\"moves\":[\"lid\"],\"stays\":[\"body\"],\"clr\":",c,
        ",\"print\":{\"body\":\"+z\",\"lid\":\"-z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("box=",l,"x",w,"x",h," cavity=",l-2*wall,"x",w-2*wall,
        "x",h-wall," capture=",bead-c," land_normal_gap=",c," lid_rim_gap=",c,
        " skirt_gap=",c," lid_total_length=",x2+tab," pry_deg=",phi," open_deg=",theta,
        " conservative_clear_deg=",clear_deg," fit_verified=0 force_modelled=0"));
}
lift_tab_lid(EMIT=true);
