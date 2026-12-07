// A7-15: collar tenoned into the principal, two pegs. No libraries; dimensions in mm.
// Compression: sloping collar shoulder bears on principal underside; tension: two pegs bear in bores.
// MEASURED: nothing. web/model.js supplies all proportions, slope 1.055 and coupon dimensions.
// Source's tenon length and peg diameter are interpretations, not surveyed dimensions.
// Chosen: exact normal shoulder clearance, rectangular router mortise, aligned slip-fit bores
// (no drawbore in rigid plastic), and 0.05 mm dogbone corner overshoot. CLR is UNVERIFIED.
// CNC setup 1: principal underside facing spindle, horizontal mortise along collar axis;
// collar end upright for the tenon cheeks. Setup 2: side up, drill peg bores to PEG+2*CLR.
// HAND: the sloped shoulder (1.055 to the collar's axis) can't be cut flat by a 3-axis router; it is sawn on the slope.
// Dogbone axes follow mortise depth (+y); outside tenon corners stay square.
// PETG: principal stood on its low end (+y growth), leaning 46.5 deg: its top face overhangs 1.5 deg past 45.
// Collar square free end down (-y growth), tenon last; watch small horizontal peg-hole bridges.
// Pegs end down (+x growth), use a brim if needed. Fit coupon only, not a structural rating.
// POSE: first withdraw pegs, then slide collar +y; a pegged collar cannot slide while pinned.
STOCK = 30; // mm principal depth; source coupon 1:5, full-size nominal STOCK=152.4
BIT_D = 6.35; // mm router diameter, absolute and unscaled
DOGBONE = true; // boolean router reliefs; false for square hand-cut mortise
CLR = 0.20; // mm per face, UNVERIFIED; never scales
PART = "all"; // principal | collar | peg_1 | peg_2 | all | none
POSE = 0; // fraction 0 assembled, 1 pegs removed and collar withdrawn
FACETS = 48; // count circle facets

module collar_tenoned_pegged(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
        PART=PART, POSE=POSE, facets=FACETS, EMIT=false) {
    s=stock/30;
    pw=33*s; pd=stock; cw=30*s; cd=39*s; tt=11*s;
    z0=7*s; z1=32*s; yt=-6*s; m=1.055; k=sqrt(1+m*m);
    peg=4.5*s; plen=41*s; top=pd*k; eps=0.01;
    shoulder=clr*k/m;
    bore=peg/2+clr;
    points=[[-1*s,13.5*s],[6*s,26*s]];
    peg_pull=60*s*min(1,2*POSE);
    collar_pull=90*s*max(0,2*POSE-1);
    r=bit_d/2; db=(r-0.05)/sqrt(2);
    assert(stock>0 && clr>0 && bit_d>0.1);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || PART=="principal" || PART=="collar" || PART=="peg_1" || PART=="peg_2");
    assert(tt+2*clr<pw && 2*r<min(tt+2*clr,z1-z0+2*clr), "bit too large for mortise");
    assert(m*(yt-clr)+top>z1+clr, "mortise breaks through principal roof");
    assert(plen/2+pw/2+clr<60*s, "peg withdrawal must clear principal before collar moves");
    // Local polygon coordinates are y,z; extrusion axis is model x.
    module yz(width) rotate([90,0,90]) linear_extrude(height=width,center=true) children();
    module axis_x(x,y,z,len,rad) translate([x,y,z]) rotate([0,90,0])
        cylinder(h=len,r=rad,center=true,$fn=facets);
    module bores() for(p=points) axis_x(0,p[0],p[1],pw+2*eps,bore);
    // Mortise is entered along y, with a flat blind end and a mouth clipped by the rafter slope.
    module mortise() {
        translate([-tt/2-clr,yt-clr,z0-clr]) cube([tt+2*clr,60*s,z1-z0+2*clr]);
        if(dogbone) for(a=[-1,1],b=[-1,1])
            translate([a*(tt/2+clr-db),yt-clr,(b<0?z0-clr:z1+clr)-b*db])
                rotate([-90,0,0]) cylinder(h=60*s,r=r,$fn=facets);
    }
    module principal() difference() {
        yz(pw) polygon([[-45*s,-45*s*m],[60*s,60*s*m],
            [60*s,60*s*m+top],[-45*s,-45*s*m+top]]);
        mortise();
        bores();
    }
    module collar() difference() {
        union() {
            yz(cw) polygon([[shoulder,0],[110*s,0],[110*s,cd],[cd/m+shoulder,cd]]);
            // Positive overlap into the body prevents an edge-only union at the root.
            yz(tt) polygon([[yt,z0],[z0/m+shoulder+eps,z0],
                [z1/m+shoulder+eps,z1],[yt,z1]]);
        }
        bores();
    }
    if(PART=="all" || PART=="principal") principal();
    if(PART=="all" || PART=="collar") translate([0,collar_pull,0]) collar();
    for(i=[0:1]) if(PART=="all" || PART==str("peg_",i+1))
        axis_x(peg_pull,points[i][0],points[i][1],plen,peg/2);
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"principal\",\"collar\",\"peg_1\",\"peg_2\"],",
        "\"bear\":[[\"principal\",\"collar\"],[\"principal\",\"peg_1\"],[\"collar\",\"peg_1\"],[\"principal\",\"peg_2\"],[\"collar\",\"peg_2\"]],",
        "\"moves\":[\"collar\",\"peg_1\",\"peg_2\"],\"stays\":[\"principal\",\"collar\",\"peg_1\",\"peg_2\"],",
        "\"motion_windows\":{\"collar_moves\":[0.5,1],\"collar_stays\":[[0,0.5]],",
        "\"peg_1_moves\":[0,0.5],\"peg_1_stays\":[[0.5,1]],\"peg_2_moves\":[0,0.5],\"peg_2_stays\":[[0.5,1]]},",
        "\"clr\":",clr,",\"print\":{\"principal\":\"+y\",\"collar\":\"-y\",\"peg_1\":\"+x\",\"peg_2\":\"+x\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("scale_from_page=",s," nominal_scale=",s/5,
        " principal_width_depth=",[pw,pd]," collar_width_depth_length=",[cw,cd,110*s],
        " tenon_thickness_height=",[tt,z1-z0]," mortise_width_height=",[tt+2*clr,z1-z0+2*clr],
        " blind_end_y=",yt-clr," shoulder_normal_gap=",clr," peg_diameter_length=",[peg,plen],
        " bore_diameter=",2*bore," peg_pull=",peg_pull," collar_pull=",collar_pull,
        " mortise_roof_min=",m*(yt-clr)+top-z1-clr," fit_verified=0 drawbore=0"));
    if(EMIT) echo("CNC",str("{\"setups\":2,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
collar_tenoned_pegged(EMIT=true);
