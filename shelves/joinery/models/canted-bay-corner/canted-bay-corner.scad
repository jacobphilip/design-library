// A10-30 canted bay corner: seven-part, 135-degree framing fit coupon; no library.
// Load: plate undersides bear on stud ends, studs on sill top; horizontal half-lap faces
// transfer compression and vertical shoulder faces locate the two walls. No nailed tension capacity claimed.
// Source: local web/model.js proportions: sill 24x15, plate 15x7, stud 7x15x60, wall length 55 mm.
// MEASURED: nothing; dimensions are source proportions, CLR per face is UNVERIFIED.
// Choice: the grade's ONE block (14 mm high), seated on the sill instead of the page's two floating blocks.
// STOCK=15 reproduces the page coupon (nominal 1:6); STOCK=90 gives its nominal full-size proportions.
// CNC: one face-up setup per member, underside-lapped members turned over before machining.
// All lap shoulders cross the entire profile: no enclosed/reentrant vertical pocket corners to dogbone.
// BIT_D and DOGBONE retained for CNC interface; no relief applies to these open straight cuts.
// POSE: 0 assembled; staged lift-off: face plate, cant plate, block, studs, cant sill; face sill stays.
// PETG: face sill/cant plate bottom down (+z); cant sill/face plate top down (-z), recess upwards.
// Studs and block bottom down (+z); translate individual exports onto the bed. No support needed.
// Watch elephant foot on lap shoulders and tipping of tall studs; this is a fit test, not a strength test.
STOCK = 15;       // mm sill thickness; nominal full-size 90 mm at source 1:6 proportions
CLR = 0.20;       // mm per mating face, absolute and UNVERIFIED; never scales
BIT_D = 6.35;     // mm router cutter diameter, absolute
DOGBONE = true;   // boolean; no inside vertical corners in these open bevel laps
PART = "all";     // face_sill | cant_sill | stud_a | stud_b | block | face_plate | cant_plate | all | none
POSE = 0;         // fraction 0..1, assembled to staged lift-off

// Reflection across the 67.5-degree corner bisector.
function bay_reflect(q) = [for (p=q) [-p[0]/sqrt(2)+p[1]/sqrt(2), p[0]/sqrt(2)+p[1]/sqrt(2)]];
function bay_clip(q,a,b,k) = [for (i=[0:len(q)-1])
    let(p=q[i],v=q[(i+1)%len(q)],fp=a*p[0]+b*p[1]-k,fv=a*v[0]+b*v[1]-k)
    each concat(fp<=0 ? [p] : [], fp*fv<0 ? [[p[0]+fp/(fp-fv)*(v[0]-p[0]),p[1]+fp/(fp-fv)*(v[1]-p[1])]] : [])];
function bay_kite(q,planes,i=0) = i==len(planes) ? q :
    bay_kite(bay_clip(q,planes[i][0],planes[i][1],planes[i][2]),planes,i+1);

module canted_bay_corner(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
                         PART=PART, POSE=POSE, EMIT=false) {
    w=stock*24/15;
    h=stock;
    st=stock*7/15;
    sd=stock;
    pt=stock*7/15;
    height=stock*4;
    length=stock*55/15;
    bh=stock*14/15;
    xa=sd*(sqrt(2)-1)+clr;
    zp=h+clr+height+clr;
    r=1/sqrt(2);
    names=["face_sill","cant_sill","stud_a","stud_b","block","face_plate","cant_plate"];
    whole=function(d) [[0,0],[length,0],[length,d],[-d,d]];
    clear=function(d) [[(d+clr)*sqrt(2),0],[length,0],[length,d],[(d+clr)*sqrt(2)-d,d]];
    stud=[[xa,0],[xa+st,0],[xa+st,sd],[xa,sd]];
    kite=bay_kite([[-4*stock,-4*stock],[4*stock,-4*stock],[4*stock,4*stock],[-4*stock,4*stock]],
        [[0,-1,0],[-r,-r,0],[1,0,xa-clr],[-r,r,xa-clr],[0,1,sd],[r,r,sd]]);
    win=function(a,b) max(0,min(1,(POSE-a)/(b-a)));
    lift_face=2.2*height*win(0,.2);
    lift_cant=1.5*height*win(.2,.4);
    lift_block=height*win(.4,.6);
    lift_studs=.8*height*win(.6,.8);
    lift_sill=2.2*h*win(.8,1);
    assert(stock>0 && clr>0 && bit_d>0);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || len(search([PART],names))==1 && search([PART],names)[0]!=[], "Unknown PART");
    assert(pt/2>clr && h/2>clr && xa+st<length, "Stock too small for clearance");
    assert((w+clr)*sqrt(2)<length, "Lap shoulder must exit both edges");
    module prism(q,z0,z1) translate([0,0,z0]) linear_extrude(z1-z0) polygon(q);
    module lap(d,t,z,upper=false,canted=false) {
        q=canted ? bay_reflect(whole(d)) : whole(d);
        qx=canted ? bay_reflect(clear(d)) : clear(d);
        // Full half plus the retained tail. Both share a whole face, forming one solid.
        union() {
            prism(q, z+(upper ? t/2+clr : 0), z+(upper ? t : t/2));
            prism(qx,z+(upper ? 0 : t/2),z+(upper ? t/2+clr : t));
        }
    }
    if(PART=="all" || PART=="face_sill") lap(w,h,0);
    if(PART=="all" || PART=="cant_sill") translate([0,0,lift_sill]) lap(w,h,0,true,true);
    if(PART=="all" || PART=="stud_a") prism(stud,h+clr+lift_studs,h+clr+height+lift_studs);
    if(PART=="all" || PART=="stud_b") prism(bay_reflect(stud),h+clr+lift_studs,h+clr+height+lift_studs);
    if(PART=="all" || PART=="block") prism(kite,h+clr+lift_block,h+clr+bh+lift_block);
    if(PART=="all" || PART=="face_plate") translate([0,0,lift_face]) lap(sd,pt,zp,true);
    if(PART=="all" || PART=="cant_plate") translate([0,0,lift_cant]) lap(sd,pt,zp,false,true);
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"face_sill\",\"cant_sill\",\"stud_a\",\"stud_b\",\"block\",\"face_plate\",\"cant_plate\"],\"bear\":[[\"face_sill\",\"cant_sill\"],[\"cant_sill\",\"stud_a\"],[\"cant_sill\",\"stud_b\"],[\"cant_sill\",\"block\"],[\"block\",\"stud_a\"],[\"block\",\"stud_b\"],[\"stud_a\",\"face_plate\"],[\"stud_b\",\"cant_plate\"],[\"face_plate\",\"cant_plate\"]],\"moves\":[\"cant_sill\",\"stud_a\",\"stud_b\",\"block\",\"face_plate\",\"cant_plate\"],\"stays\":[\"face_sill\"],\"clr\":",clr,",\"print\":{\"face_sill\":\"+z\",\"cant_sill\":\"-z\",\"stud_a\":\"+z\",\"stud_b\":\"+z\",\"block\":\"+z\",\"face_plate\":\"-z\",\"cant_plate\":\"+z\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("corner_deg=135 stock=",stock," sill_width=",w," sill_half=",h/2," plate_half=",pt/2," wall_length=",length," stud_section=",st,"x",sd," stud_height=",height," stud_setback=",xa," block_height=",bh," block_bottom=",h+clr," lap_shoulder_offset=",clr," plate_bottom=",zp," assembled_height=",zp+pt," clr_per_face=",clr," fit_verified=0 nailed_strength_modelled=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
canted_bay_corner(EMIT=true);
