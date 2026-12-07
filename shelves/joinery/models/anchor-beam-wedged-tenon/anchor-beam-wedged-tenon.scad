// A6-21 Anchor-beam wedged tenon; four working coupon parts. No library.
// Tension -x: tenon slot slopes -> keys -> post outer face x=STOCK.
// Compression: beam shoulders -> post inner face; weight: tenon -> mortise sill.
// MEASURED: nothing. Proportions from web/model.js; no historic dimensions claimed.
// Chosen: 48 mm stock so 6.35 mm dogbones leave key-bearing lands; CLR at bearing faces.
// CLR is absolute, UNVERIFIED; friction, driving force and timber strength untested.
// CNC setups (4): post x face, through mortise; beam +y and -y faces, cheeks,
// shoulder outline and tapered through key slots; keys flat on z face, profiles.
// Sloping key-slot walls need a 3-axis finishing pass from the beam y face.
// PETG: post grows +x (mortise axis vertical); beam grows +x (far end down, tenon up);
// keys grow +z (flat faces down). Translate each selected part onto the bed.
// Beam key-slot roofs bridge between z walls; inspect these small open-ended bridges in slicer.
// Layers cross the beam, so the tenon root is a layer line: watch it split; and elephant foot.
// POSE withdraws both keys +y; beam/post remain seated. No load rating.
STOCK = 48; // mm chosen CNC coupon; -D STOCK=88.9 gives a nominal 4x4
CLR = 0.20; // mm per face, UNVERIFIED, never scaled
BIT_D = 6.35; // mm CNC router diameter
DOGBONE = true; // boolean; false for square hand-cut corners
PART = "all"; // post | beam | wedge_a | wedge_b | all | none
POSE = 0; // fraction 0..1; 0 seated, 1 keys withdrawn
FACETS = 48; // segments per dogbone circle

module anchor_beam_wedged_tenon(stock=STOCK, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, facets=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    s=stock; c=clr; e=0.01;
    h=1.4*s; z=0.8*s; mid=z+h/2;
    lo=mid-s/2; hi=mid+s/2; w=0.2*s;
    end=2*s; len=2*s; R=0.8*s; k=0.2*s;
    slope=0.2/1.6; g=c*sqrt(1+slope*slope);
    levels=[mid-0.25*s,mid+0.25*s];
    edge=function(y) s+c+0.1*s+slope*(y+R);
    r=bit_d/2; d=(r-0.05)/sqrt(2);
    // 2026-11-01: the far-wall relief is offset, not on the bisector. Printed +x that wall is the slot roof, and a
    // bisector relief rose r-d = 0.97 mm above it on both z sides, so the roof met only those reliefs, never a wall,
    // and began in the air at the -y cheek (Gate 7 air 1.0 mm, z 59.5 and 83.5). Its centre now sits fx in from the
    // roof and fz in from the z wall, still 0.05 past the corner, so it rises LIP above the roof: under Gate 7's 0.5.
    lip=0.4; fx=r-lip; fz=sqrt(pow(r-0.05,2)-fx*fx);
    travel=R+w+2*c;
    assert(s>0 && c>0 && bit_d>0.1);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || PART=="post" || PART=="beam" || PART=="wedge_a" || PART=="wedge_b");
    assert(!dogbone || (d<w+c && d<k+2*c), "Bit too large for this coupon");
    assert(end-edge(w)-g>r, "Insufficient relish beyond key slots");
    assert(!dogbone || sqrt(d*d+pow(k/2+c-d,2))>r+c,
        "Increase STOCK or reduce BIT_D: dogbones erase the key-bearing land");
    assert(!dogbone || (lip>0.05 && sqrt(fx*fx+pow(k/2+c-fz,2))>r+c),
        "Far-wall relief: LIP must exceed 0.05, and the reliefs must not erase the tapered key-bearing land");

    // Circle centers lie INSIDE the cut-away, on the internal corner bisector.
    module post_cut() {
        translate([-e,-w-c,lo-c]) cube([s+2*e,2*(w+c),s+2*c]);
        if(dogbone) for(y=[-1,1], zz=[lo-c+d,hi+c-d])
            translate([-e,y*(w+c-d),zz]) rotate([0,90,0])
                cylinder(r=r,h=s+2*e,$fn=facets);
    }
    module post() difference() {
        translate([0,-s/2,0]) cube([s,s,3*s]);
        post_cut();
    }
    module key_slot(v) {
        translate([0,0,v-k/2-c]) linear_extrude(k+2*c)
            polygon([[s-c,-w-e],[edge(-w-e)+g,-w-e],
                     [edge(w+e)+g,w+e],[s-c,w+e]]);
        if(dogbone) for(t=[-1,1]) {
            translate([s-c+d,w+e,v+t*(k/2+c-d)]) rotate([90,0,0])
                cylinder(r=r,h=2*(w+e),$fn=facets);
            // Shear the far-wall relief with the tapered wall, along the cutter axis y; offset fx/fz (2026-11-01).
            multmatrix([[1,slope,0,edge(0)+g-fx],[0,1,0,0],[0,0,1,v+t*(k/2+c-fz)],[0,0,0,1]])
                translate([0,w+e,0]) rotate([90,0,0])
                    cylinder(r=r,h=2*(w+e),$fn=facets);
        }
    }
    module beam() difference() {
        union() {
            translate([-len,-s/2,z]) cube([len-c,s,h]);
            // Positive overlap at root, rather than an edge-only union.
            translate([-2*c,-w,lo]) cube([end+2*c,2*w,s]);
        }
        for(v=levels) key_slot(v);
    }
    module key(v) translate([0,POSE*travel,v-k/2]) linear_extrude(k)
        polygon([[s+c,-R],[edge(-R),-R],[edge(R),R],[s+c,R]]);

    if(PART=="post" || PART=="all") post();
    if(PART=="beam" || PART=="all") beam();
    if(PART=="wedge_a" || PART=="all") key(levels[0]);
    if(PART=="wedge_b" || PART=="all") key(levels[1]);
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"post\",\"beam\",\"wedge_a\",\"wedge_b\"],\"bear\":[[\"post\",\"beam\"],[\"post\",\"wedge_a\"],[\"post\",\"wedge_b\"],[\"beam\",\"wedge_a\"],[\"beam\",\"wedge_b\"]],\"moves\":[\"wedge_a\",\"wedge_b\"],\"stays\":[\"post\",\"beam\"],\"clr\":",c,",\"print\":{\"post\":\"+x\",\"beam\":\"+x\",\"wedge_a\":\"+z\",\"wedge_b\":\"+z\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("stock=",s," post_height=",3*s," beam_length=",len+end,
        " tenon_width=",2*w," tenon_height=",s," mortise=",2*(w+c),"x",s+2*c,
        " extension=",end-s," key_length=",2*R," key_thickness=",k,
        " taper=",slope," slot_normal_gap=",c," shoulder_gap=",c,
        " post_key_gap=",c," relish=",end-edge(w)-g,
        " key_bearing_each_cheek=",min(R,s/2)-w-c,
        " withdrawal=",POSE*travel," release_travel=",travel," fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":4,\"bit\":",bit_d,",\"stock\":",s,"}"));
}
anchor_beam_wedged_tenon(EMIT=true);
