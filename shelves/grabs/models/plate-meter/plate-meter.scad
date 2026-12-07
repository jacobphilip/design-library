eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G5-02 plate-meter: shaft -> two lug flanks -> G5-01 plate; seed weight -> floor -> port.
// BOSL2 cyl/cuboid/offset_stroke(rounded=false); uses G5-01 data AND geometry, never a copy.
// No farm seed measured: SEED=[L,W,T] and SPACING_IN are the real design basis (50 dry seeds).
// CHOICE: indexed demonstration, one pitch by .75, dwell .75..1; push .75..85, then gravity drop.
// Dog roots slide inward into captive outside T-slots; cutoff shoe bridges cells, riding plate lands.
// Knocker nose enters only if its entire footprint clears the ACTUAL cell; shoulder limits descent.
// Contact is quasistatic: release snaps between supports, not a dynamic spring/impact simulation.
// Print floor/hub/plate +z; both dogs +y on their constant-width side; FREE=true exports relaxed dogs.
// Use >=121 poses + extra cell-entry frames; deform knocker, and gate FREE=true separately.
// Coupon: COUPON=true, parts coupon-floor/cutoff; PART=coupon displays both for preload trial.
// ⚠ Chosen PETG 1.2 mm leaves, 52 mm free span, 0.9 mm free shoe datum: coupon decides force/life.
// No local meshes, fit, strength, printability or remote gate pass claimed.
// Crop-matched floor cartridge: port and dog station depend on CROP; shaft/pocket datums are shared.
include <BOSL2/std.scad>
include <BOSL2/rounding.scad>
use <../seed-plate/seed-plate.scad>
CROP = "sweet-corn-su"; // same keys/table as G5-01
SEED = undef; // mm [L,W,T], measured lot override
SPACING_IN = undef; // inches, requested spacing override
MODE = undef; // edge | flat | round, preset when undef
CLR = 0.4; // mm pocket radial AND axial running allowance; seed per-side allowance
TRAVEL_PER_REV_IN = 72; // inches per plate revolution
GROUND_MPH = 3; // mph, illustrative only
PART = "all"; // floor | hub | plate | seed | cutoff | knocker | coupon-floor | coupon | all | none
POSE = 0; // 0..1: index, push, drop
COUPON = false; // floor sector and cutoff only
FREE = false; // relaxed dogs only; PART=cutoff or knocker or all
DRAW_CLR = 0.05; // mm radial bought-envelope reduction
FLOOR_T = 3.2; // mm floor web
LEAF_T = 1.2; // mm bending section, two 0.6-mm lines
DOG_W = 1.6; // mm tangential extrusion; also nose width
FREE_SHOE = 0.9; // mm above floor top, unloaded cutoff shoe bottom
$fn = 96;
module plate_meter(CROP=CROP,SEED=SEED,SPACING_IN=SPACING_IN,MODE=MODE,CLR=CLR,
 TRAVEL_PER_REV_IN=TRAVEL_PER_REV_IN,GROUND_MPH=GROUND_MPH,PART=PART,POSE=POSE,
 COUPON=COUPON,FREE=FREE,DRAW_CLR=DRAW_CLR,FLOOR_T=FLOOR_T,LEAF_T=LEAF_T,
 DOG_W=DOG_W,FREE_SHOE=FREE_SHOE,EMIT=false,FACETS=96) {
 $fn=FACETS;
 d=seed_spec(CROP,SEED,SPACING_IN,MODE,CLR,TRAVEL_PER_REV_IN); c=d[4]; r=d[5];
 h=seed_axes(d)[2]; pitch=360/d[3]; base=FLOOR_T+CLR; top=base+c[2];
 theta=(min(POSE/0.75,1)-1)*pitch; cutang=-min(0.55*pitch,max(12,atan(c[0]/r)+6));
 coupon=COUPON || PART=="coupon" || PART=="coupon-floor";
 push=0.5*min(1,max(0,(POSE-0.75)/0.10));
 fall=max(0,(POSE-0.85)/0.15)*(h+FLOOR_T+3); drop=push+fall;
 nose_depth=min(3,c[2]+CLR-0.25); stop=top+0.05-nose_depth;
 // Four corners in the nearest rotated cell: convex aperture contains whole square iff all fit.
 function in_cell(x,y) = let(a=theta+round(-theta/pitch)*pitch,
  xx=x*cos(a)+y*sin(a)-r, yy=-x*sin(a)+y*cos(a))
  d[1]=="edge" ? xx>=-c[1]/2+eps && abs(yy)<=c[0]/2-eps :
  pow(xx/(c[1]/2-eps),2)+pow(yy/(c[0]/2-eps),2)<=1;
 open_cell=min([for(x=[r-0.6,r+0.6],y=[-DOG_W/2,DOG_W/2]) in_cell(x,y)?1:0])==1;
 // Conservative seed footprint before dwell; exact flat-nose / ellipsoid-top contact at port.
 seed_near=abs(theta)<atan((d[0][0]/2+DOG_W/2)/r);
 seed_top=FLOOR_T+h-DRAW_CLR-drop;
 nose_z=FREE ? FLOOR_T+FREE_SHOE-nose_depth :
  max(open_cell?stop:top+0.05,seed_near?seed_top+eps:stop);
 shoe_z=FREE?FLOOR_T+FREE_SHOE:top+0.05;
 knocker_shoe=nose_z+nose_depth;
 assert(POSE>=0 && POSE<=1 && LEAF_T>=0.8 && DOG_W>=0.8 && DOG_W<c[0]-0.4);
 assert(c[2]>=1.2 && c[2]<11.2 && CLR>=0.2 && CLR<=0.6);
 assert(top+0.05-FLOOR_T-FREE_SHOE<=10,"Cutoff deflection exceeds chosen 10 mm budget");
 assert(knocker_shoe-FLOOR_T-FREE_SHOE<=13,"Knocker exceeds chosen 13 mm budget");
 function dog_path(z) = [for(i=[0:32]) let(u=i/32,shape=u*u*(3-2*u))
  [140-52*u,(FLOOR_T+17)*(1-shape)+(z+LEAF_T/2)*shape]];
 function dog_outline(z) = offset_stroke(dog_path(z),width=LEAF_T,rounded=false,start="flat",end="flat");
 // Evaluate the installed BOSL2 path routine even on PART=none echo-only checks.
 assert(len(dog_outline(shoe_z))>4 && len(dog_outline(knocker_shoe))>4);
 module at_dog(a) { rotate([0,0,a]) children(); }
 module port() {
  // Cell-shaped through port, enlarged by 0.4 mm per planar side; floor supports prior cells.
  seed_cell(d,delta=0.8,h=FLOOR_T+1.5+4*eps,z=-2*eps);
 }
 module tower(a) { at_dog(a) difference() {
  translate([140,0,FLOOR_T-3*eps]) cuboid([8,8,16+3*eps],anchor=BOTTOM);
  // Open outward for insertion. One retaining shoulder has a 1.8 mm printable roof ledge.
  translate([137.9,-DOG_W/2-0.1,FLOOR_T+10]) cube([6.1+eps,DOG_W+2,4.2]);
  translate([137.9-eps,-DOG_W/2-0.1,FLOOR_T+14.2-eps])
   cube([6.1+3*eps,DOG_W+0.2,1.8+3*eps]);
 } }
 module floor_part() {
  difference() {
   union() {
    cyl(r=92,h=FLOOR_T,anchor=BOTTOM);
    translate([0,0,FLOOR_T-eps]) difference() {
     cyl(r=92-0.02,h=1.5+eps,anchor=BOTTOM);
     translate([0,0,-eps]) cyl(r=88+CLR,h=1.5+3*eps,anchor=BOTTOM);
    }
    for(a=coupon?[cutang]:[cutang,0]) at_dog(a)
     translate([116,0,0.02]) cuboid([60,12,FLOOR_T-0.04],anchor=BOTTOM);
    for(a=coupon?[cutang]:[cutang,0]) tower(a);
   }
   translate([0,0,-eps]) cyl(r=10.2,h=FLOOR_T+2*eps,anchor=BOTTOM);
   port();
  }
 }
 module hub() { rotate([0,0,theta]) difference() {
  union() {
   translate([0,0,-2.6]) cyl(r=16,h=2.5,anchor=BOTTOM);
   translate([0,0,-0.12]) cyl(r=10,h=base+d[6]-0.03,anchor=BOTTOM);
   // 45-degree underside on each lug; fixed top datum across every plate thickness.
   for(a=[0,180]) rotate([0,0,a]) rotate([90,0,0]) linear_extrude(height=4,center=true)
    polygon([[9.8,base+0.15],[10,base+0.15],[14,base+4.15],[14,base+11.83],[9.8,base+11.83]]);
  }
  translate([0,0,-2.6-eps]) cyl(d=6,h=base+15+2*eps,anchor=BOTTOM,$fn=6);
  translate([12,0,-0.45]) cyl(d=1.5,h=0.35+eps,anchor=BOTTOM);
 } }
 // Leaf bends in radial/vertical plane. Its side is one offset outline, mitred at every sample.
 module dog(a,z,knock=false) { at_dog(a) {
  union() {
   rotate([90,0,0]) linear_extrude(height=DOG_W,center=true) union() {
    polygon(dog_outline(z));
    translate([138,FLOOR_T+10.1]) square([4,7.6]);
    // Shoe reaches inner land when an empty rim cell is beneath the nose.
    translate([r-c[1]/2-1.2,z]) square([88.2-(r-c[1]/2-1.2),LEAF_T]);
    if(knock) translate([r-0.6,z-nose_depth]) square([1.2,nose_depth+LEAF_T-eps]);
   }
   // Captive root head carries upward preload into the tower roof, at 0.1 mm allowance.
   translate([138+eps,-DOG_W/2+eps,FLOOR_T+10.12]) cube([4-2*eps,DOG_W+1.8-eps,3.98]);
  }
 } }
 module row_part(part) {
  seed_plate(CROP=CROP,SEED=SEED,SPACING_IN=SPACING_IN,MODE=MODE,CLR=CLR,
   TRAVEL_PER_REV_IN=TRAVEL_PER_REV_IN,PART=part,POSE=0,COUPON=false,EMIT=false,FACETS=FACETS);
 }
 if(!FREE && !coupon) {
  if(PART=="floor" || PART=="all") floor_part();
  if(PART=="hub" || PART=="all") hub();
  if(PART=="plate" || PART=="all") translate([0,0,base]) rotate([0,0,theta]) row_part("plate");
  if(PART=="seed" || PART=="all") rotate([0,0,theta]) seed_envelope(d,DRAW_CLR,z=FLOOR_T-drop);
 }
 if(!FREE && coupon && (PART=="coupon" || PART=="coupon-floor" || PART=="all"))
  intersection() { floor_part(); translate([0,0,-eps]) seed_sector(r=160,inner=52,h=30); }
 if(PART=="cutoff" || PART=="all" || PART=="coupon") dog(cutang,shoe_z);
 if(!coupon && (PART=="knocker" || PART=="all")) dog(0,knocker_shoe,true);
 if(EMIT) echo("MANIFEST",str(FREE ?
  "{\"parts\":[\"cutoff\",\"knocker\"],\"bear\":[],\"moves\":[],\"stays\":[\"cutoff\",\"knocker\"],\"print\":{\"cutoff\":\"+y\",\"knocker\":\"+y\"},\"bought\":[]," : coupon ?
  "{\"parts\":[\"coupon-floor\",\"cutoff\"],\"bear\":[[\"coupon-floor\",\"cutoff\"]],\"moves\":[],\"stays\":[\"coupon-floor\",\"cutoff\"],\"print\":{\"coupon-floor\":\"+z\",\"cutoff\":\"+y\"},\"bought\":[]," :
  str("{\"parts\":[\"floor\",\"hub\",\"plate\",\"seed\",\"cutoff\",\"knocker\"],",
   "\"bear\":[[\"floor\",\"hub\"],[\"floor\",\"plate\"],[\"hub\",\"plate\"],[\"floor\",\"seed\"],[\"plate\",\"seed\"],",
   "[\"floor\",\"cutoff\"],[\"floor\",\"knocker\"],[\"plate\",\"cutoff\"],[\"plate\",\"knocker\"]],",
   "\"moves\":[\"hub\",\"plate\",\"seed\",\"knocker\"],\"stays\":[\"floor\",\"cutoff\",\"hub\",\"plate\",\"knocker\"],",
   "\"motion_windows\":{\"hub_moves\":[0,0.75],\"plate_moves\":[0,0.75],\"hub_stays\":[0.75,1],\"plate_stays\":[0.75,1],",
   "\"seed_moves\":[[0,0.75],[0.75,1]],\"knocker_moves\":[0,0.85],\"knocker_stays\":[0.9,1]},",
   "\"print\":{\"floor\":\"+z\",\"hub\":\"+z\",\"plate\":\"+z\",\"cutoff\":\"+y\",\"knocker\":\"+y\"},\"bought\":[\"seed\"],"),"\"clr\":",CLR,"}"));
 if(EMIT) echo("DERIVED",str("crop=",CROP," mode=",d[1]," seed_LWT=",d[0]," N=",d[3],
  " actual_spacing_in=",TRAVEL_PER_REV_IN/d[3]," cell_LDT=",c," plate_thickness=",c[2],
  " two_seed_risk=",seed_risk(d)," hub_top=",base+d[6]," plate_angle=",theta,
  " index_window=[0,0.75] push_window=[0.75,0.85] drop_window=[0.75,1] seed_drop=",drop,
  " cutoff_angle=",cutang," cutoff_deflection=",shoe_z-FLOOR_T-FREE_SHOE,
  " cutoff_deflection_budget=10 knocker_deflection_budget=13 leaf_span=52 leaf_section=",LEAF_T,
  " knocker_deflection=",knocker_shoe-FLOOR_T-FREE_SHOE," nose_z=",nose_z," nose_depth=",nose_depth,
  " nose_clears_cell=",open_cell?1:0," floor_thickness=",FLOOR_T," pocket_clr=",CLR,
  " cells_per_second=",GROUND_MPH*17.6*d[3]/TRAVEL_PER_REV_IN," speed_warning=",GROUND_MPH>7?1:0,
  " free_print=",FREE?1:0," fit_verified=0 force_requires_coupon=1 mesh_gate_run=0"));
 if(EMIT && seed_risk(d)) echo("WARNING: two_seed_risk=1; grade the lot and test the three-cell coupon.");
}
plate_meter(EMIT=true,FACETS=$fn);
