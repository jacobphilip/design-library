eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G2-04 gasket-ring: a printed ring with a DOVETAIL groove that captures a bought elastomer gasket cord (an O-ring loop).
// Capture is honest: the lip opening is LIP*cord (85 %), narrower than the cord, so the cord must squeeze past the lip and then
// relaxes on the floor under it - no retainer, no glue. The groove floor is FLOOR*cord wide, DEPTH*cord deep, so the seated cord
// stands (1-DEPTH)*cord proud for the lid or rim to compress. Flanks lean (FLOOR-LIP)/2/DEPTH from vertical (~15.7 deg): printable.
// Every size is ASSUMED: pail-lid = 5 mm cord on a 300 mm loop for the 5-gal pail (rim 297 measured in water-scrubber; the loop is
// not), paint-can 4 mm on 170 (research K: 1-gal can 6.6 in OD), jar-lid 3 mm on 86. Groove ratios are typical dovetail O-ring
// groove proportions, NOT a checked handbook table. Overrides: LOOP_OD, LOOP_ID, CORD (two of the three fix the loop).
// POSE 0..1: the cord rests on the lip edges, is pushed in and seats on the floor. The cord BENDS, so it is drawn by keyframes:
// an ellipse of conserved section area whose semi-axis a follows the lip edge - the edge stays ON the section boundary through the
// passage (a = lip half-width at the lip plane, round again 0.53 r below it). Export with --keyframes 13 --deform gasket.
// Load path: lid or rim -> cord -> groove floor and flanks -> ring -> LUGS screw ears. The cord is bought, DRAW_CLR under on both axes.
// Print +z, groove up: the 15.7 deg flank undercut is the only overhang. The ring and cord are both rotate_extrude at one $fn so
// their facets share phase; the lugs are separate bodies that never meet the cord.
// Coupon (COUPON=true / PART="coupon"): a straight bar with three STRAIGHT dovetail grooves, lip at nominal / -0.2 / +0.2 mm,
// dots 1/2/3, floor and depth unchanged - push a cut length of cord into each. ~10 min.
// No fit, elastic, STL or Gate 7 results claimed here; the remote gates decide.
PRESET = "pail-lid"; // pail-lid | paint-can | jar-lid
LOOP_OD = undef; // mm: the gasket loop's outside diameter, tape across
LOOP_ID = undef; // mm: the loop's inside diameter
CORD = undef; // mm: cord thickness (calipers; or (OD-ID)/2)
LIP = 0.85; // lip opening as a fraction of the cord (ASSUMED dovetail proportion)
DEPTH = 0.80; // groove depth as a fraction of the cord
FLOOR = 1.30; // groove floor width as a fraction of the cord
WALL = 2.4; // mm of ring each side of the groove floor
FLOOR_T = 2; // mm of ring under the groove
LUGS = 6; // screw ears
HOLE_D = 4.4; // mm, #8 wood screw clearance (research: 11/64 in, single source)
SECT = 36; // points around the cord section
PART = "all"; // ring | gasket | coupon | all | none
POSE = 0; // 0..1, the cord pushed from the lip to the floor
COUPON = false; // coupon-only manifest and geometry
DRAW_CLR = 0.05; // mm shrink on the bought cord's section, never printed geometry
$fn = 96;
// name, loop OD, cord, assumed
function gasket_presets() = [
 ["pail-lid", 300, 5, 1], // ASSUMED: 5-gal pail lid, rim 297 measured, loop not
 ["paint-can", 170, 4, 1], // ASSUMED: 1-gal paint can, 6.6 in OD (research K)
 ["jar-lid", 86, 3, 1] // ASSUMED: wide-mouth jar lid
];
function gasket_preset(name) = let(rows=[for(p=gasket_presets()) if(p[0]==name) p])
 assert(len(rows)==1,str("Unknown PRESET: ",name)) rows[0];
// Public data API. [cord, loop_od, loop_id, rm(centreline radius), r, o(lip half), fh(floor half), depth, T(ring thickness), zc0, zc1, assumed]
function gasket_spec(preset="pail-lid",loop_od=undef,loop_id=undef,cord=undef,lip=0.85,depth=0.8,floor=1.3,floor_t=2) =
 let(p=gasket_preset(preset),
  w=!is_undef(cord)?cord:(!is_undef(loop_od)&&!is_undef(loop_id))?(loop_od-loop_id)/2:p[2],
  od=!is_undef(loop_od)?loop_od:!is_undef(loop_id)?loop_id+2*w:p[1],
  rm=(od-w)/2,r=w/2,o=lip*w/2,fh=floor*w/2,dp=depth*w,T=floor_t+dp,
  zc0=T+sqrt(r*r-o*o),zc1=T-dp+r)
 assert(w>0 && od>2*w && lip<1 && lip>0.5 && floor>lip && depth<1 && depth>0.5 && floor_t>=1)
 assert(o*o+pow(T-zc1,2)>=r*r,"the seated cord still sits on the lip edge: deepen DEPTH")
 assert(o+(T-zc1)*(fh-o)/dp>=r,"the flanks pinch the seated cord: widen FLOOR")
 [w,od,od-2*w,rm,r,o,fh,dp,T,zc0,zc1,p[3]];
// Section semi-axis (radial) of an ellipse of area pi*r^2 whose boundary passes through the lip edge (o, 0) when its centre is
// dz above the lip plane; r when the round cord already clears the edge. The conjugate axis is r^2/a.
function sect_a(dz,r,o) = abs(dz)<1e-6 ? o :
 let(D=1-4*dz*dz*o*o/pow(r,4)) D<0 ? r : min(r,sqrt((1-sqrt(D))*pow(r,4)/(2*dz*dz)));
module gasket_ring(PRESET=PRESET,LOOP_OD=LOOP_OD,LOOP_ID=LOOP_ID,CORD=CORD,LIP=LIP,DEPTH=DEPTH,FLOOR=FLOOR,WALL=WALL,
 FLOOR_T=FLOOR_T,LUGS=LUGS,HOLE_D=HOLE_D,SECT=SECT,PART=PART,POSE=POSE,COUPON=COUPON,DRAW_CLR=DRAW_CLR,EMIT=false,FACETS=96) {
 $fn=FACETS;
 d=gasket_spec(PRESET,LOOP_OD,LOOP_ID,CORD,LIP,DEPTH,FLOOR,FLOOR_T);
 w=d[0]; rm=d[3]; r=d[4]; o=d[5]; fh=d[6]; dp=d[7]; T=d[8]; zc0=d[9]; zc1=d[10]; coupon=COUPON || PART=="coupon";
 assert(POSE>=0 && POSE<=1);
 zc=zc0+(zc1-zc0)*POSE; a=sect_a(zc-T,r,o); b=r*r/a;
 Ri=rm-fh-WALL; Ro=rm+fh+WALL;
 module groove2d(dl=0) { polygon([[-(o+dl),T+eps],[o+dl,T+eps],[fh,T-dp],[-fh,T-dp]]); } // the dovetail, lip up, centred on x=0
 module ring_part() {
  // 2026-09-25: outline and ears are ONE 2D shape extruded once, then the groove is cut. Ears as separate bodies left their top
  // faces coplanar with the ring's and Manifold wrote a T-junction there (18 open edges at z=T on the jar-lid): NoError, not watertight.
  difference() {
   linear_extrude(T) union() {
    difference() { circle(r=Ro); circle(r=Ri); }
    for(i=[0:LUGS-1]) rotate((i+0.5)*360/LUGS) hull() { translate([Ro+4,0]) circle(d=10); translate([Ro-1,-5]) square([eps,10]); } // one convex ear, 1 mm into the wall
   }
   rotate_extrude() translate([rm,0]) groove2d();
   for(i=[0:LUGS-1]) rotate([0,0,(i+0.5)*360/LUGS]) translate([Ro+4,0,-eps]) cylinder(h=T+2*eps,d=HOLE_D);
  }
 }
 module gasket_part() { // the bought cord at this POSE: an inscribed ellipse polygon, DRAW_CLR under on both axes, swept round the loop
  rotate_extrude() polygon([for(i=[0:SECT-1]) let(th=i*360/SECT) [rm+(a-DRAW_CLR)*cos(th),zc+(b-DRAW_CLR)*sin(th)]]);
 }
 CWL=3; SEG=20; WEB=3; L=3*SEG+4*WEB; Wd=2*fh+2*CWL; // coupon bar
 module coupon_part() {
  difference() {
   cube([L,Wd,T]);
   for(i=[0:2]) translate([WEB+i*(SEG+WEB),Wd/2,0]) {
    rotate([90,0,90]) linear_extrude(SEG) groove2d([0,-0.1,0.1][i]); // lip nominal / -0.2 / +0.2 on the opening
    for(j=[0:i]) translate([SEG/2+(j-i/2)*1.8,fh+CWL/2,T-0.35]) cylinder(d=1,h=0.35+eps);
   }
  }
 }
 if(coupon && (PART=="coupon" || PART=="all")) coupon_part();
 if(!coupon) {
  if(PART=="ring" || PART=="all") ring_part();
  if(PART=="gasket" || PART=="all") gasket_part();
 }
 vol0=2*PI*rm*PI*pow(r-DRAW_CLR,2); // Pappus, the round cord at POSE 0
 if(EMIT) echo("MANIFEST",coupon ?
  "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":0.2}" :
  str("{\"parts\":[\"ring\",\"gasket\"],\"bear\":[[\"ring\",\"gasket\"]],\"moves\":[\"gasket\"],\"stays\":[\"ring\"],",
  "\"print\":{\"ring\":\"+z\"},\"bought\":[\"gasket\"],\"analytic\":{\"gasket\":",round(vol0*10)/10,"},\"clr\":0.2}"));
 if(EMIT) echo(str("PRESETS=",[for(p=gasket_presets()) p[0]]));
 if(EMIT) echo("DERIVED",str("preset=",PRESET," cord=",w," loop_od=",d[1]," loop_id=",d[2]," centreline_d=",2*rm," assumed=",d[11],
  " lip_w=",round(2*o*100)/100," floor_w=",round(2*fh*100)/100," depth=",round(dp*100)/100," flank_deg=",round(atan((fh-o)/dp)*10)/10,
  " squeeze_pct=",round((1-LIP)*100)," proud=",round((w-dp)*100)/100," seated_lip_clr=",round((sqrt(o*o+pow(T-zc1,2))-r)*1000)/1000,
  " ring_od=",round(2*Ro*100)/100," ring_id=",round(2*Ri*100)/100," ring_t=",T," lugs=",LUGS," lug_pcd=",round(2*(Ro+4)*100)/100,
  " hole_d=",HOLE_D," travel=",round((zc0-zc1)*100)/100," zc0=",round(zc0*1000)/1000," zc1=",round(zc1*1000)/1000," face_z=",T,
  " sect_a=",round(a*1000)/1000," sect_b=",round(b*1000)/1000," coupon_l=",L," coupon_w=",round(Wd*100)/100," mesh_gate_run=0"));
}
gasket_ring(EMIT=true,FACETS=$fn);
