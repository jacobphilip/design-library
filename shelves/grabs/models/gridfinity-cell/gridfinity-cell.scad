eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G2-06 gridfinity-cell: ONE base cell (GX x GY) and ONE bin. The foot bottom seats on the base floor; the profile locates it.
// Gridfinity (Zack Freedman, 2022) is MIT: gridfinity.xyz says "released under the MIT license". kennetek/gridfinity-rebuilt-openscad
// LICENSE read 2026-09-24: MIT (c) 2023 Kenneth Hodson, plus MIT (c) 2023 Zachary Freedman and Voidstar Lab LLC. Nothing copied:
// only the published NUMBERS are used (its src/core/standard.scad, read 2026-09-24); every solid here is a BOSL2 rect hull.
// Numbers: pitch 42, gap 0.5 (bin 41.5, R 3.75), foot 0.8/1.8/2.15 = 4.75 tall (bottom 35.6, R 0.8), bin floor at 7 (one unit),
// lip 0.7/1.8/1.9 = 4.4 tall reaching 2.6 in, magnets 6.5 dia x 2.4 deep on 26 mm centres, minimum wall 0.95.
// DERIVED, not read: the baseplate profile = the foot offset 0.25 outward -> 0.7/1.8/2.15, 4.65 tall, 42 at the crest (matches
// the documented 4.65 wall). Bottoms flush, every face clears 0.25 normal: the bin RESTS ON THE FLOOR, the profile only locates.
// CHOSEN (!): WALL 1.2 (three 0.4 lines); BASE_FLOOR 1 (the published frame is open, a floor makes one cell a tray); RIM 1 flat
// on the outer crest (0 = the published knife edge, tiles at 42, reads thin); LIP_CREST 0.4 flat (a stacked foot seats on the
// 45s below it, unchanged). MAGNETS false: none in inventory; true = pockets in the feet and a 3 mm base floor with pockets.
// POSE 0 = seated (the gate's rest, check 3), 1 = lifted DROP mm clear; the page runs the same slider. Motion is rigid.
// Nothing is bought: DRAW_CLR none, both parts print +z, the fit is the published 0.25 mm per side.
// Coupon: three base-cell corners and three foot corners at profile offsets 0 / -0.2 / +0.2 per side, dots 1/2/3, all +z.
// UNRESOLVED 2026-09-25: a multi-cell bin (2x1) exports NON-MANIFOLD at the flare/body seam (three constructions tried); 1x1 only on the page.
include <BOSL2/std.scad>
PRESET = "1x1"; // 1x1 | 1x1-h6 | 2x1 (2x1: export not yet manifold, see header)
GX = undef; // grid units in X; overrides the preset
GY = undef; // grid units in Y; overrides the preset
HU = undef; // height units of 7 mm, lip excluded; overrides the preset
LIP = true; // stacking lip on the bin
MAGNETS = false; // 6.5 x 2.4 pockets, 26 mm centres; a bought magnet is a need
WALL = 1.2; // mm bin wall (! chosen; published minimum 0.95)
BASE_FLOOR = 1.0; // mm floor under the base profile (! chosen; 3.0 when MAGNETS)
RIM = 1.0; // mm crest flat on the base's OUTER walls (! chosen; 0 = published knife edge)
LIP_CREST = 0.4; // mm crest flat on the lip (! chosen; 0 = published knife edge)
DROP = 20; // mm the bin lifts at POSE 1
PART = "all"; // base | bin | coupon | foot | all | none
POSE = 0; // 0 seated .. 1 lifted
COUPON = false; // coupon-only manifest and geometry
$fn = 96;
PITCH = 42; GAP = 0.5; UNIT = 7; R_BIN = 3.75; R_BASE = 4; // published
FOOT = [[2.95,0],[2.15,0.8],[2.15,2.6],[0,4.75]]; // [inset from 41.5, z] bottom-up, published
BASEP = [[2.85,0],[2.15,0.7],[2.15,2.5],[0,4.65]]; // [inset from 42, z] bottom-up, derived
LIPP = [[2.6,0],[1.9,0.7],[1.9,2.5],[0,4.4]]; // [inset from 41.5, z] up from the wall top, published
MAG_D = 6.5; MAG_H = 2.4; MAG_C = 13; // published pocket and half of the 26 mm centres
function gf_presets() = [["1x1",1,1,3],["1x1-h6",1,1,6],["2x1",2,1,3]]; // key, GX, GY, HU
function gf_preset(k) = let(r=[for(p=gf_presets()) if(p[0]==k) p]) assert(len(r)==1,str("Unknown PRESET: ",k)) r[0];
// [gx, gy, hu, binL, binW, wallTop, binTop, baseL, baseW, floor, cavityL, cavityW]
function gf_spec(preset="1x1",gx=undef,gy=undef,hu=undef,wall=1.2,floor=1,rim=1,lip=true,magnets=false) =
 let(p=gf_preset(preset),x=is_undef(gx)?p[1]:gx,y=is_undef(gy)?p[2]:gy,h=is_undef(hu)?p[3]:hu,
 fl=magnets?max(floor,3):floor)
 assert(x>=1 && y>=1 && x==round(x) && y==round(y) && h>=2 && h==round(h) && wall>=0.95 && rim>=0 && fl>=0.8)
 [x,y,h,x*PITCH-GAP,y*PITCH-GAP,h*UNIT,h*UNIT+(lip?4.4:0),x*PITCH+2*rim,y*PITCH+2*rim,fl,x*PITCH-GAP-2*wall,y*PITCH-GAP-2*wall];
function cells(x,y) = [for(i=[0:x-1],j=[0:y-1]) [(i-(x-1)/2)*PITCH,(j-(y-1)/2)*PITCH]];
// one lofted polyhedron per profile stack (BOSL2 skin): 45 deg between levels, no hull chain, no coincident faces
module stepped(w,l,r,pts,d=0) skin([for(p=pts) path3d(rect([w-2*(p[0]-d),l-2*(p[0]-d)],rounding=r-(p[0]-d)),p[1])],slices=0);
module pockets(z0) for(sx=[-1,1],sy=[-1,1]) translate([sx*MAG_C,sy*MAG_C,z0]) cyl(d=MAG_D,h=MAG_H+eps,anchor=BOTTOM);
module base_cut(d=0) stepped(PITCH,PITCH,R_BASE,concat(BASEP,[[-1,5.65]]),d); // 45 deg past the crest
module foot(d=0) stepped(PITCH-GAP,PITCH-GAP,R_BIN,FOOT,d);
FLARE = 1.5; // mm a multi-cell foot flares out and up (45 deg) toward a neighbouring foot; apex of the V at z=5
module flared_foot(nl,nr,nd,nu) skin(concat([for(p=FOOT) path3d(rect([PITCH-GAP-2*p[0],PITCH-GAP-2*p[0]],rounding=R_BIN-p[0]),p[1])],
 [path3d(move([FLARE*(nr-nl)/2,FLARE*(nu-nd)/2],rect([PITCH-GAP+FLARE*(nl+nr),PITCH-GAP+FLARE*(nd+nu)],rounding=R_BIN)),4.75+FLARE)]),slices=0);
module dots(n,x,y,z) for(j=[0:n-1]) translate([x+2*j,y,z-0.35]) cyl(d=1,h=0.35+eps,anchor=BOTTOM);
module gridfinity_cell(PRESET=PRESET,GX=GX,GY=GY,HU=HU,LIP=LIP,MAGNETS=MAGNETS,WALL=WALL,BASE_FLOOR=BASE_FLOOR,
 RIM=RIM,LIP_CREST=LIP_CREST,DROP=DROP,PART=PART,POSE=POSE,COUPON=COUPON,EMIT=false,FACETS=96) {
 $fn=FACETS;
 s=gf_spec(PRESET,GX,GY,HU,WALL,BASE_FLOOR,RIM,LIP,MAGNETS);
 L=s[3]; W=s[4]; H=s[5]; HT=s[6]; FL=s[9]; coupon=COUPON || PART=="coupon" || PART=="foot";
 assert(POSE>=0 && POSE<=1);
 crest = LIP_CREST>0 ? [[LIP_CREST,4.4-LIP_CREST],[LIP_CREST,5.4]] : [[-1,5.4]];
 lipcut = concat([for(p=LIPP) if(p[1]<4.4-LIP_CREST) p], crest);
 module base_body(gx,gy,rim,fl,d=0) difference() {
  translate([0,0,-fl]) linear_extrude(height=fl+4.65) rect([gx*PITCH+2*rim,gy*PITCH+2*rim],rounding=R_BASE+rim);
  for(c=cells(gx,gy)) translate([c[0],c[1],0]) { base_cut(d); if(MAGNETS) pockets(-MAG_H); }
 }
 module bin_body() difference() {
  if(s[0]*s[1]==1) stepped(L,W,R_BIN,concat(FOOT,[[0,HT]])); // one loft
  else union() { // each foot flares 45 deg TOWARD its neighbours only: the V between feet is a roof, not a flat ceiling
   for(i=[0:s[0]-1],j=[0:s[1]-1]) translate([(i-(s[0]-1)/2)*PITCH,(j-(s[1]-1)/2)*PITCH,0])
    flared_foot(i>0?1:0,i<s[0]-1?1:0,j>0?1:0,j<s[1]-1?1:0);
   translate([0,0,4.75+FLARE]) linear_extrude(height=HT-4.75-FLARE) rect([L,W],rounding=R_BIN); // starts on the flare caps
  }
  stepped(L,W,R_BIN, LIP ? concat([[WALL,UNIT],[WALL,H-1.4],[2.6,H]],[for(i=[1:len(lipcut)-1]) [lipcut[i][0],lipcut[i][1]+H]])
   : [[WALL,UNIT],[WALL,HT+1]]); // cavity, 45 deg support under the lip's reach, then the lip: ONE chain
  if(MAGNETS) for(c=cells(s[0],s[1])) translate([c[0],c[1],0]) pockets(-eps);
 }
 module base_corner(d) intersection() { base_body(1,1,RIM,FL,d); translate([0,0,-FL-1]) cube([PITCH/2+RIM,PITCH/2+RIM,FL+7]); }
 module foot_corner(d) intersection() { // foot plus a body stub to z=7, one chain
  stepped(PITCH-GAP,PITCH-GAP,R_BIN,concat(FOOT,[[0,UNIT]]),d);
  translate([0,0,-1]) cube([PITCH/2+0.5,PITCH/2+0.5,UNIT+2]);
 }
 pc = PITCH/2+RIM+2; // pitch of the three coupon corners
 module coupon_part() difference() {
  union() {
   for(i=[0:2]) translate([i*pc,0,0]) base_corner([0,-0.2,0.2][i]);
   translate([0,0,-FL]) cube([2*pc+PITCH/2+RIM,PITCH/2+RIM,FL]); // one floor joins the three
  }
  for(i=[0:2]) dots(i+1,i*pc+5,5,0);
 }
 module foot_part() difference() {
  union() {
   for(i=[0:2]) translate([i*pc,0,0]) foot_corner([0,-0.2,0.2][i]);
   for(i=[0:1]) translate([i*pc+PITCH/2-1.5,2,5.25]) cube([pc-PITCH/2+3,10,UNIT-5.25]); // bars bridge stub to stub
  }
  for(i=[0:2]) dots(i+1,i*pc+5,5,UNIT);
 }
 if(coupon) {
  if(PART=="coupon" || PART=="all") coupon_part();
  if(PART=="foot" || PART=="all") translate([0,PITCH/2+RIM+6,0]) foot_part();
 } else {
  if(PART=="base" || PART=="all") base_body(s[0],s[1],RIM,FL);
  if(PART=="bin" || PART=="all") translate([0,0,POSE*DROP]) bin_body();
 }
 if(EMIT) echo("MANIFEST",coupon ?
  "{\"parts\":[\"coupon\",\"foot\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\",\"foot\"],\"print\":{\"coupon\":\"+z\",\"foot\":\"+z\"},\"bought\":[],\"clr\":0.25}" :
  "{\"parts\":[\"base\",\"bin\"],\"bear\":[[\"base\",\"bin\"]],\"moves\":[\"bin\"],\"stays\":[\"base\"],\"print\":{\"base\":\"+z\",\"bin\":\"+z\"},\"bought\":[],\"clr\":0.25}");
 if(EMIT) echo(str("PRESETS=",[for(p=gf_presets()) p[0]]));
 if(EMIT) echo("DERIVED",str("preset=",PRESET," grid=",[s[0],s[1]]," hu=",s[2]," bin_LWH=",[L,W,HT]," wall_top=",H,
  " lip=",LIP?1:0," lip_reach=",LIP?2.6:0," foot_profile=[0.8,1.8,2.15]"," foot_bottom=",PITCH-GAP-5.9,
  " base_LWH=",[s[7],s[8],FL+4.65]," base_floor=",FL," rim=",RIM," wall=",WALL," cavity_LWD=",[s[10],s[11],HT-UNIT],
  " clearance_side=",GAP/2," chamfer_gap=",GAP/2," seat=floor drop=",DROP," magnets=",MAGNETS?1:0," pitch=",PITCH));
}
gridfinity_cell(EMIT=true,FACETS=$fn);
