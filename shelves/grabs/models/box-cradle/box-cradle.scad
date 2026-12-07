eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G4-07 G1-06 box-cradle: a printed cradle that holds a bought box-shaped object by its outline (2026-09-25).
// Four tape numbers: L, W, T and the corner radius R. The object lies flat (L x W down, T up) in a pocket CLR
//   over it: a floor with two countersunk #8 holes, two low end walls, and two SIDE WALLS carrying a bead that
//   reaches BEAD past the wall face and sits PLAY above the object's rounded top shoulder: a detent, not a clamp.
// The side walls FLEX to let the object past the bead. Drawn per POSE (SOLID-SPEC keyframes) as rigid plates
//   rotated about their outer bottom edge by the least angle that clears the passing object by G0 — the tip
//   deflection is right, the curvature is not; no force, stress or modulus is claimed. The coupon decides.
// POSE 0 = object seated on the floor, walls at rest (the gate's rest); 1 = object lifted DROP clear.
// Presets ALL ASSUMED (research/libraries-2026-09-24.md lists no tape measure or power brick): tape-25ft
//   80x80x45 R12, tape-16ft 70x68x40 R10, brick-laptop 150x65x30 R4. L/W/T/R override any of them.
// The tape's rounded case is drawn as a box with every edge rounded R; the belt clip is ignored and T is the
//   thickness across it. The object is a bought envelope drawn DRAW_CLR under. Screws: #8 clearance 4.4
//   (11/64 in), head 8.6, from the same survey; the object rests on the floor over the countersunk heads.
// Print the holder flat (+z): HOLDER=true, PART="holder" (cradle + walls fused); the gate also screens them apart.
// Coupon: three 10 mm slices of floor and side walls on one strip, pocket width W+2CLR, -0.2, +0.2; dots 1/2/3.
// No fit verified, no snap force asserted. The page draws its own section from DERIVED, not a mesh cut.
include <BOSL2/std.scad>
PRESET = "tape-25ft"; // tape-25ft | tape-16ft | brick-laptop
L = undef;            // mm taped length; overrides the preset
W = undef;            // mm taped width; overrides the preset
T = undef;            // mm taped thickness (up); overrides the preset
R = undef;            // mm corner radius of the case; overrides the preset
CLR = 0.4;            // mm per side, pocket over the object
WALL = 2.4;           // mm side and end walls, six 0.4 lines
FLOOR = 3;            // mm floor
BEAD = 1.0;           // mm the bead reaches past the wall face
BEAD_H = 1.2;         // mm bead vertical face; a 45 deg lead-in above it
PLAY = 0.1;           // mm the bead sits above the shoulder contact
G0 = 0.05;            // mm the deflected wall clears the passing object by
END_FRAC = 0.35;      // end walls this fraction of T tall
DRAW_CLR = 0.05;      // mm the bought envelope is drawn under, never printed geometry
PART = "all";         // cradle | wallL | wallR | object | holder | coupon | all | none
POSE = 0;             // 0 seated .. 1 lifted
COUPON = false;       // coupon-only manifest and geometry
HOLDER = false;       // the fused holder (cradle + walls at rest) as the one part to slice
$fn = 64;
function box_presets() = [["tape-25ft",80,80,45,12],["tape-16ft",70,68,40,10],["brick-laptop",150,65,30,4]]; // ASSUMED
function box_preset(k) = let(r=[for(p=box_presets()) if(p[0]==k) p]) assert(len(r)==1,str("Unknown PRESET: ",k)) r[0];
// [L, W, T, R, yi, yb, zb0, top0, Lin, Lout, Wout, endh, drop]
function box_spec(preset="tape-25ft",L=undef,W=undef,T=undef,R=undef,CLR=0.4,WALL=2.4,BEAD=1,BEAD_H=1.2,PLAY=0.1,END_FRAC=0.35) =
 let(p=box_preset(preset),l=is_undef(L)?p[1]:L,w=is_undef(W)?p[2]:W,t=is_undef(T)?p[3]:T,r=is_undef(R)?p[4]:R)
 assert(l>0 && w>0 && t>0 && r>=BEAD+0.5 && 2*r<=min(l,w,t) && CLR>=0.1 && BEAD>CLR)
 let(d=sqrt(r*r-(r-BEAD+CLR)*(r-BEAD+CLR)),zb0=t-r+d+PLAY,top0=zb0+BEAD_H+BEAD+0.6,yi=w/2+CLR,lin=l+2*CLR)
 [l,w,t,r,yi,yi-BEAD,zb0,top0,lin,lin+2*WALL,2*(yi+WALL),END_FRAC*t,top0+4];
// half-width of the drawn object at height h above its bottom (every edge rounded Rd); off the object = far away
function hw_obj(h,Wd,Td,Rd) = (h<=0 || h>=Td) ? -1e9 : let(c=h<Rd?Rd-h:h>Td-Rd?h-(Td-Rd):0) Wd/2-Rd+sqrt(max(0,Rd*Rd-c*c));
module box_cradle(PRESET=PRESET,L=L,W=W,T=T,R=R,CLR=CLR,WALL=WALL,FLOOR=FLOOR,BEAD=BEAD,BEAD_H=BEAD_H,PLAY=PLAY,G0=G0,
 END_FRAC=END_FRAC,DRAW_CLR=DRAW_CLR,PART=PART,POSE=POSE,COUPON=COUPON,HOLDER=HOLDER,EMIT=false,FACETS=64) {
 $fn=FACETS;
 s=box_spec(PRESET,L,W,T,R,CLR,WALL,BEAD,BEAD_H,PLAY,END_FRAC);
 l=s[0]; w=s[1]; t=s[2]; r=s[3]; yi=s[4]; zb0=s[6]; top0=s[7]; lin=s[8]; lout=s[9]; wout=s[10]; endh=s[11]; drop=s[12];
 yp=yi+WALL; Wd=w-2*DRAW_CLR; Td=t-2*DRAW_CLR; Rd=r-DRAW_CLR; RO=2; // RO <= WALL: the side walls end on straight edge
 coupon=COUPON || PART=="coupon"; holder=HOLDER || PART=="holder";
 assert(POSE>=0 && POSE<=1);
 // the bead's inner edge and lead-in, sampled, in the wall's own frame (pivot = outer bottom edge)
 samp=concat([for(i=[0:3]) [-WALL-BEAD,zb0+i*BEAD_H/3]],[for(i=[1:5]) [-WALL-BEAD+i*BEAD/5,zb0+BEAD_H+i*BEAD/5]]);
 function zo(pose) = FLOOR+pose*drop+DRAW_CLR;
 function pen(th,pose) = max([for(q=samp) let(y=yp+q[0]*cos(th)+q[1]*sin(th),z=FLOOR+q[1]*cos(th)-q[0]*sin(th))
  hw_obj(z-zo(pose),Wd,Td,Rd)+G0-y]);
 function theta(pose,lo=0,hi=20,i=0) = pen(lo,pose)<=0 ? lo : i>=22 ? hi : let(m=(lo+hi)/2) pen(m,pose)<=0 ? theta(pose,lo,m,i+1) : theta(pose,m,hi,i+1);
 th=theta(POSE); assert(pen(20,POSE)<=0,"20 deg of wall rotation does not clear the object: raise R or lower BEAD");
 flex=[for(i=[0:40]) theta(i/40)]; ps=[for(i=[0:40]) if(flex[i]>1e-4) i/40];
 wa=len(ps)?max(0,ps[0]-1/40):0.45; wb=len(ps)?min(1,ps[len(ps)-1]+1/40):0.55; fmax=max(flex);
 module column(lx,wy,h) linear_extrude(height=h) rect([lx,wy],rounding=RO);
 module cradle_part() intersection() {
  union() {
   difference() {
    column(lout,wout,FLOOR);
    for(sx=[-1,1]) translate([sx*lin/4,0,0]) {
     translate([0,0,-eps]) cyl(d=4.4,h=FLOOR+2*eps,anchor=BOTTOM);
     translate([0,0,FLOOR-2.1]) cyl(d1=4.4,d2=8.6,h=2.1+eps,anchor=BOTTOM);
    }
   }
   for(sx=[-1,1]) translate([sx*(lin+WALL)/2,0,FLOOR-eps]) cuboid([WALL,wout,endh+eps],anchor=BOTTOM);
  }
  translate([0,0,-1]) column(lout,wout,FLOOR+endh+2);
 }
 module wall_profile(dy=0) polygon([[-WALL,0],[0,0],[0,top0],[-WALL,top0],[-WALL,zb0+BEAD_H+BEAD],
  [-WALL-BEAD,zb0+BEAD_H],[-WALL-BEAD,zb0],[-WALL,zb0]]);
 module wall_part(side,angle,len=lin,dy=0) mirror([0,side<0?1:0,0]) translate([0,yp+dy,FLOOR]) rotate([-angle,0,0])
  rotate([90,0,90]) linear_extrude(height=len,center=true) wall_profile();
 module object_part() translate([0,0,zo(POSE)]) cuboid([l-2*DRAW_CLR,Wd,Td],rounding=Rd,anchor=BOTTOM);
 SL=10; pc=SL+2; // coupon slice length and pitch
 module coupon_part() difference() {
  union() {
   column(2*pc+SL+2*RO,wout+0.2,FLOOR); // floor runs past the end slices so no wall stands over a rounded corner
   for(i=[0:2]) let(dy=[0,-0.1,0.1][i]) translate([(i-1)*pc,0,0]) for(side=[-1,1]) wall_part(side,0,SL,dy);
  }
  for(i=[0:2]) for(j=[0:i]) translate([(i-1)*pc+(j-i/2)*2,0,FLOOR-0.35]) cyl(d=1,h=0.35+eps,anchor=BOTTOM);
 }
 if(coupon) { if(PART=="coupon" || PART=="all") coupon_part(); }
 else if(holder) { if(PART=="holder" || PART=="all") union() { cradle_part(); wall_part(1,0); wall_part(-1,0); } }
 else {
  if(PART=="cradle" || PART=="all") cradle_part();
  if(PART=="wallR" || PART=="all") wall_part(1,th);
  if(PART=="wallL" || PART=="all") wall_part(-1,th);
  if(PART=="object" || PART=="all") object_part();
 }
 if(EMIT) echo("MANIFEST", coupon ?
  str("{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":",CLR,"}") : holder ?
  str("{\"parts\":[\"holder\"],\"bear\":[],\"moves\":[],\"stays\":[\"holder\"],\"print\":{\"holder\":\"+z\"},\"bought\":[],\"clr\":",CLR,"}") :
  str("{\"parts\":[\"cradle\",\"wallL\",\"wallR\",\"object\"],\"bear\":[[\"cradle\",\"object\"],[\"cradle\",\"wallL\"],[\"cradle\",\"wallR\"]],",
   "\"moves\":[\"object\",\"wallL\",\"wallR\"],\"stays\":[\"cradle\",\"wallL\",\"wallR\"],",
   "\"motion_windows\":{\"wallL_moves\":[",wa,",",wb,"],\"wallL_stays\":[[0,",wa,"],[",wb,",1]],",
   "\"wallR_moves\":[",wa,",",wb,"],\"wallR_stays\":[[0,",wa,"],[",wb,",1]]},",
   "\"print\":{\"cradle\":\"+z\",\"wallL\":\"+z\",\"wallR\":\"+z\"},\"bought\":[\"object\"],\"clr\":",CLR,"}"));
 if(EMIT) echo(str("PRESETS=",[for(p=box_presets()) p[0]]));
 if(EMIT) echo("DERIVED",str("preset=",PRESET," LWT=",[l,w,t]," R=",r," source=ASSUMED pocket_LW=",[lin,2*yi],
  " holder_LWH=",[lout,wout,FLOOR+top0]," floor=",FLOOR," wall=",WALL," end_h=",endh," bead_reach=",BEAD," bead_z=",zb0+FLOOR,
  " wall_top=",top0+FLOOR," hold_play=",PLAY," clr=",CLR," flex_deg_max=",fmax," flex_tip_mm=",top0*sin(fmax),
  " flex_now_deg=",th," window=",[wa,wb]," drop=",drop," screw=#8x2_csk coupon_widths=",[2*yi,2*yi-0.2,2*yi+0.2]));
}
box_cradle(EMIT=true,FACETS=$fn);
