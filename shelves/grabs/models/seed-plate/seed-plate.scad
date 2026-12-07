eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G5-01 seed-plate: hub lug flanks -> keyed boss -> cell wall -> ONE bought seed.
// BOSL2 cyl/cuboid; OD 176 is B-type CLASS ONLY, not Deere-compatible.
// Real design basis: caliper means of 50 dry lot seeds SEED=[L,W,T], plus SPACING_IN.
// Research defaults below are not measurements of this farm's seed; confidence H/M/L.
// Edge: L tangent, T radial, W upright. Flat/round: L tangent, W radial, T upright.
// Round cells are closed ellipses: retain the measured ball's unequal planar axes.
// Print plate/coupon +z. Fixed boss TOP 12 mm above underside, independent of rim thickness.
// Coupon: 60-degree annular sector, dots 1/2/3 = nominal/-0.2/+0.2 length AND depth.
// two_seed_risk: can two seed-boxes stand in the cell along any axis (all 6 orientations)? Not a singulation proof.
// No fit, elastic, STL or Gate 7 results claimed. Coupon and all remote gates still required.
include <BOSL2/std.scad>
CROP = "sweet-corn-su"; // preset key
SEED = undef; // mm [L,W,T]; measured lot overrides preset
SPACING_IN = undef; // inches; measured planting spacing overrides preset
MODE = undef; // edge | flat | round; undef selects crop mode
CLR = 0.4; // mm per side, research's approximately 1/64 inch
TRAVEL_PER_REV_IN = 72; // inches of ground travel per plate revolution
GROUND_MPH = 3; // mph; illustrative speed, not a printed-meter rating
PART = "all"; // plate | seed | coupon | all | none
POSE = 0; // 0..1, one cell pitch
COUPON = false; // coupon-only manifest and geometry
DRAW_CLR = 0.05; // mm radial shrink on bought envelope, never printed geometry
$fn = 96;
// key, mode, L W T (mm), spacing (in). Choices within ranges identified; ⚠ absent data.
function seed_presets() = [
 ["sweet-corn-su","edge",10.56,7.91,3.45,8], // M; UGA spacing
 ["sweet-corn-sh2","edge",8.95,6.285,2.7,8], // L; bounding-box midpoints; ⚠ T assumed
 ["field-flat-corn","edge",11.4,7.4,4.85,6], // H graded MF range midpoints; M spacing
 ["pinto","flat",12.60,8.00,4.83,3], // M; ⚠ spacing, BRIEF bean example
 ["black","flat",9.6,5.9,4.9,3], // M; ⚠ spacing
 ["navy","flat",9,6,4.5,3], // L; ⚠ all dimensions and spacing; not the oversized Mexican lot
 ["kidney","flat",17.2,8.9,6.1,3], // M Nelson light red; ⚠ spacing
 ["snap-bean","flat",14.62,8.12,5.945,3], // M range midpoints; UGA 2..4 spacing
 ["pea-smooth","round",8.3,7,6.2,2], // M Nelson large lot; garden-pea spacing
 ["pea-wrinkled","round",9,8,7.6,2], // M L/W midpoints; ⚠ T from diameter midpoint
 ["sunflower-confection","flat",24.4,9,4.1,12], // M Manisa; ⚠ spacing, photo-field choice
 ["sunflower-oilseed","flat",9.52,5.12,3.27,8], // M Gupta dry lot; ⚠ spacing
 ["pumpkin","flat",17.7,9.4,2.6,36], // M Pumpkin Group, not measured Howden
 ["butternut","flat",16.3,8,2.5,36], // L L range midpoint; ⚠ W/T chosen, NOT range minima
 ["zucchini","flat",13.5,8.4,3.1,24], // H group means; Johnny's spacing
 ["cucumber","flat",7.98,3.35,1.185,9], // L second reported range midpoints; Earthway spacing
 ["radish","round",3.34,2.52,2.01,1], // H dry lot
 ["beet-ball","round",6.14,5.31,4.18,3.6], // M sugar beet; ⚠ garden-ball surrogate; Earthway spacing
 ["zinnia","flat",8.6,4,0.9,12], // M biometry dimensions, NOT its erroneous mass
 ["cosmos","flat",11.5,1.8,1.2,12] // H L range midpoint; ⚠ W/T absent, chosen; Johnny's spacing
];
function seed_preset(crop) = let(rows=[for(p=seed_presets()) if(p[0]==crop) p])
 assert(len(rows)==1,str("Unknown CROP: ",crop)) rows[0];
// Public data API; explicit inputs keep use<> composition independent of lexical globals.
// [seed,mode,requested spacing,N,cell L/D/T,radius,boss top,bore radius,lug radial end,lug width]
function seed_spec(crop="sweet-corn-su",seed=undef,spacing=undef,mode=undef,clr=0.4,travel=72) =
 let(p=seed_preset(crop),s=is_undef(seed)?[p[2],p[3],p[4]]:seed,
 m=is_undef(mode)?p[1]:mode,sp=is_undef(spacing)?p[5]:spacing,
 dim=m=="edge"?[s[0],s[2],s[1]]:s,c=dim+[2*clr,2*clr,2*clr])
 assert(len(s)==3 && min(s)>0 && sp>0 && travel>0 && clr>=0.1)
 assert(m=="edge" || m=="flat" || m=="round")
 [s,m,sp,min(72,max(2,round(travel/sp))),c,88-(m=="edge"?0:2)-c[1]/2,12,10,14,4];
function seed_axes(d) = d[1]=="edge"?[d[0][2],d[0][0],d[0][1]]:[d[0][1],d[0][0],d[0][2]];
function seed_risk(d) = let(c=d[4],s=d[0],v=c[0]*c[1]*c[2]*(d[1]=="edge"?1:PI/4),
 perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]],
 packs=max([for(p=perms) floor(c[0]/s[p[0]])*floor(c[1]/s[p[1]])*floor(c[2]/s[p[2]])]))
 packs>=2?1:0;   // 2026-09-24 session: the volume clause fired on all 20 presets (a box always holds two ellipsoids' volume) — geometry only
module seed_sector(r=89,inner=52,h=14) {
 rotate([0,0,-30]) rotate_extrude(angle=60) translate([inner,0]) square([r-inner,h]);
}
module seed_cell(d,delta=0,h=20,z=-0.01) {
 c=d[4]; r=d[5];
 translate([r,0,z]) linear_extrude(height=h)
 if(d[1]=="edge") translate([-c[1]/2-delta,-(c[0]+delta)/2])
  square([c[1]+delta+2,c[0]+delta]);
 else scale([c[1]+delta,c[0]+delta]) circle(d=1);
}
module seed_envelope(d,DRAW_CLR=0.05,z=0) {
 a=seed_axes(d);
 translate([d[5],0,z+a[2]/2]) scale(a-[2*DRAW_CLR,2*DRAW_CLR,2*DRAW_CLR]) sphere(d=1);
}
module seed_plate(CROP=CROP,SEED=SEED,SPACING_IN=SPACING_IN,MODE=MODE,CLR=CLR,
 TRAVEL_PER_REV_IN=TRAVEL_PER_REV_IN,GROUND_MPH=GROUND_MPH,PART=PART,POSE=POSE,
 COUPON=COUPON,DRAW_CLR=DRAW_CLR,EMIT=false,FACETS=96) {
 $fn=FACETS;
 d=seed_spec(CROP,SEED,SPACING_IN,MODE,CLR,TRAVEL_PER_REV_IN);
 c=d[4]; t=c[2]; n=d[3]; r=d[5]; coupon=COUPON || PART=="coupon";
 web=2*(r-c[1]/2)*sin(180/n)-c[0];
 assert(POSE>=0 && POSE<=1 && t>=1.2 && t<d[6]-0.8);
 assert(web>=0.8,"Cells need >=0.8 mm webs: increase spacing or measure a smaller lot");
 module blank() {
  union() {
   cyl(d=176,h=t,anchor=BOTTOM);
   translate([0,0,t-eps]) cyl(r1=19+d[6]-t,r2=19,h=d[6]-t+eps,anchor=BOTTOM);
  }
 }
 module plate() {
  difference() {
   blank();
   translate([0,0,-eps]) cyl(r=d[7]+0.15,h=d[6]+2*eps,anchor=BOTTOM);
   for(a=[0,180]) rotate([0,0,a]) translate([9, -d[9]/2-0.15,-2*eps])
    cube([d[8]-9+0.15,d[9]+0.3,d[6]+4*eps]);
   for(i=[0:n-1]) rotate([0,0,i*360/n]) seed_cell(d,h=t+2*eps);
   translate([0,-43,t-0.35]) linear_extrude(height=0.35+eps)
    text(str(CROP," / ",n),size=3,halign="center",font="Liberation Sans:style=Bold");
  }
 }
 module coupon_part() {
  difference() {
   seed_sector(r=88,inner=52,h=t);
   for(i=[0:2]) rotate([0,0,(i-1)*20]) {
    seed_cell(d,delta=[0,-0.2,0.2][i],h=t+2*eps);
    for(j=[0:i]) translate([60,(j-i/2)*2,t-0.35]) cyl(d=1,h=0.35+eps,anchor=BOTTOM);
   }
  }
 }
 if(coupon && (PART=="coupon" || PART=="all")) coupon_part();
 if(!coupon) rotate([0,0,POSE*360/n]) {
  if(PART=="plate" || PART=="all") plate();
  if(PART=="seed" || PART=="all") seed_envelope(d,DRAW_CLR);
 }
 if(EMIT) echo("MANIFEST",coupon ?
  "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":0.4}" :
  str("{\"parts\":[\"plate\",\"seed\"],\"bear\":[[\"plate\",\"seed\"]],\"moves\":[\"plate\",\"seed\"],\"stays\":[],",
  "\"print\":{\"plate\":\"+z\"},\"bought\":[\"seed\"],\"clr\":",CLR,"}"));
 if(EMIT) echo(str("CROPS=",[for(p=seed_presets()) p[0]]));
 if(EMIT) echo("DERIVED",str("crop=",CROP," mode=",d[1]," seed_LWT=",d[0]," N=",n,
  " spacing_requested_in=",d[2]," actual_spacing_in=",TRAVEL_PER_REV_IN/n," cell_LDT=",c,
  " plate_thickness=",t," hub_top=",d[6]," cell_radius=",r," web_bound=",web,
  " two_seed_risk=",seed_risk(d)," ground_mph=",GROUND_MPH,
  " cells_per_second=",GROUND_MPH*17.6*n/TRAVEL_PER_REV_IN," speed_warning=",GROUND_MPH>7?1:0,
  " measured_lot=",is_undef(SEED)?0:1," mesh_gate_run=0"));
 if(EMIT && seed_risk(d)) echo("WARNING: two_seed_risk=1; two seeds fit this cell along one axis — test the graded lot in the coupon.");
}
seed_plate(EMIT=true,FACETS=$fn);
