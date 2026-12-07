// L2-03 L-hook clip: two printable PETG coupons, dimensions in mm.
// Load -Z: short-leg underside bears on keeper sill top; tooth blocks withdrawal -X.
// The long arm carries the moment through a concentric, generous-radius elbow to the pad.
// Source: web/model.js defaults and INDEX.md L2-03. MEASURED: nothing; force/strain unknown.
// Chosen: restore both housing side walls omitted by the teaching cutaway; H=50 (was 34)
// to enclose its calculated window head. All other nominal dimensions follow the page.
// Chosen: pad width equals W (page W+2), making the entire clip side flush to the bed.
// No library: plain extruded profiles and boxes. CLR per face is UNVERIFIED.
// POSE 0 engaged; first open elbow, then withdraw -X. Deformed outline is a chord
// approximation, not a strain simulation: long-arm top follows the rotating elbow.
// Print PETG: clip on its +Y side (build -y), so the L and elbow lie in the bed plane.
// Housing on its window outer +X face (build -x), open end up; window is bed-level.
// Watch elephant foot at the window/tooth, elbow whitening and permanent set; test gently.
L = 22;             // mm long arm height to inside short-leg underside
S = 16;             // mm short-leg reach from inside arm
T = 3.2;            // mm arm and short-leg thickness
R = 3.2;            // mm inside elbow radius
OV = 2;             // mm tooth depth below short-leg underside
TW = 2.6;           // mm tooth thickness along X
W = 8;              // mm clip width along Y
CLR = 0.20;         // mm per face, UNVERIFIED; never scales
WALL = 3.2;         // mm housing walls and floor
HOUSE_W = 22;       // mm housing outside width
PAD = 8;            // mm pad extension along -X
TRAVEL = 16;        // mm withdrawal after opening
Z0 = -5;            // mm housing bottom elevation
H = 50;             // mm housing height; chosen to enclose window
HEADROOM = 8;        // mm window head clearance from page
THETA_MAX = 0.42*180/PI; // deg elbow opening, page 0.42 radians
FLEX_END = 0.68;     // fraction of stroke before withdrawal
FACETS = 32;        // segments per quarter-circle elbow
PART = "all";       // housing | clip | all | none
POSE = 0;           // fraction 0 engaged, 1 opened and withdrawn

module l_hook_clip(l=L, s=S, t=T, r=R, ov=OV, tw=TW, w=W, clr=CLR,
        wall=WALL, house_w=HOUSE_W, pad=PAD, travel=TRAVEL, z0=Z0, h=H,
        headroom=HEADROOM, theta_max=THETA_MAX, flex_end=FLEX_END,
        facets=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    cx=t+r; cz=l-r; outer=r+t;
    xwall=t+r+1.6; xo=xwall+wall;
    wy=w/2+clr;
    wt=l+t+headroom+(t+s)*sin(theta_max);
    sill=l-clr;
    theta=theta_max*min(1,POSE/flex_end);
    pull=travel*max(0,(POSE-flex_end)/(1-flex_end));
    function turn(p) = [cx+(p[0]-cx)*cos(theta)-(p[1]-cz)*sin(theta),
                       cz+(p[0]-cx)*sin(theta)+(p[1]-cz)*cos(theta)];
    // One perimeter: no split hook, seam, hinge pin or disconnected elbow.
    outline=concat([[0,0]],
        [for(i=[0:facets]) turn([cx+outer*cos(180-90*i/facets),cz+outer*sin(180-90*i/facets)])],
        [for(p=[[t+s,l+t],[t+s,l-ov],[t+s-tw,l-ov],[t+s-tw,l]]) turn(p)],
        [for(i=[0:facets]) turn([cx+r*cos(90+90*i/facets),cz+r*sin(90+90*i/facets)])],
        [[t,0]]);
    assert(POSE>=0 && POSE<=1 && clr>0 && flex_end>0 && flex_end<1);
    assert(r>=t/2 && r<min(l,s) && facets>=8, "elbow radius/segmentation unsuitable");
    assert(house_w/2-wall>(w+2)/2+clr, "pad hits side walls");
    assert(wt<z0+h && sill>z0+wall, "window does not fit housing");
    assert(t+s-tw>xo+clr && ov>clr, "tooth must hook behind sill");
    assert(cz+(t+s-tw-cx)*sin(theta_max)+(r-ov)*cos(theta_max)>l+clr,
           "hook does not clear sill before withdrawal");
    module xz(width) translate([0,width/2,0]) rotate([90,0,0]) linear_extrude(width) children();
    module housing() difference() {
        union() {
            translate([-pad,-house_w/2,z0]) cube([xo+pad,house_w,wall]);
            for(y=[-house_w/2,house_w/2-wall])
                translate([-pad,y,z0]) cube([xo+pad,wall,h]);
            translate([xwall,-house_w/2,z0]) cube([wall,house_w,h]);
        }
        // Fully through the end wall; keeper sill is integral with the housing.
        translate([xwall-0.01,-wy,sill]) cube([wall+0.02,2*wy,wt-sill]);
    }
    module clip() translate([-pull,0,0]) union() {
        xz(w) polygon(outline);
        xz(w) polygon([[-pad,0],[t,0],[t,t],[-pad,t]]);
    }
    if(PART=="housing" || PART=="all") housing();
    if(PART=="clip" || PART=="all") clip();
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"housing\",\"clip\"],\"bear\":[[\"housing\",\"clip\"]],\"moves\":[\"clip\"],\"stays\":[\"housing\"],\"clr\":",clr,",\"print\":{\"housing\":\"-x\",\"clip\":\"-y\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("window_width=",2*wy," window_bottom=",sill," window_top=",wt,
        " housing_top=",z0+h," inside_radius=",r," seated_overlap=",ov-clr,
        " tooth_behind_sill=",t+s-tw-xo," sill_gap=",clr," floor_gap=",-z0-wall,
        " theta_deg=",theta," pull=",pull," travel=",travel," fit_verified=0 force_modelled=0"));
}
l_hook_clip(EMIT=true);
