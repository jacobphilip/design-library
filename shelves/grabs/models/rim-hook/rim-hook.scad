eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G2-01 G2-02 G2-03 G2-05 G2-07 rim-hook: a printed hook over the rolled or beaded rim of a bought container (2026-09-25).
// Sized by the RIM PROFILE, four tape numbers: rim inside diameter (0 = straight rim), wall under the bead, bead thickness
//   at the top (wall included), bead drop below the top. PRESET table below: the pail's rim ID 297 is the grabs INDEX;
//   every other number is ASSUMED (research/libraries-2026-09-24.md). RIM_ID / WALL_T / BEAD_T / BEAD_H override it.
// Pocket: a CIRCLE round the bead's section, radius = half its diagonal + CLR. A rectangular pocket with a toe under the
//   bead is form-closed (five contacts block every rigid motion), so a rigid hook can only go on by ROCKING about the
//   bead's centre and then lifting straight up. The toe reaches to CLR of the wall under the bead: an outboard load rocks
//   it onto that wall (the load face) and the pocket's inner arc takes the couple at the rim's top-inner corner.
// POSE 0 = seated (the gate measures bearing at 0); 0..0.5 rocks the hook ccw by rock_deg about the pocket centre, with a
//   lift k*sin(phi) because a curved hook on a curved rim BINDS at its ends when rocked (W^2/8R, so WIDTH is capped per
//   rim radius); 0.5..1 lifts it clear. Rigid on purpose: nothing flexes. Path checked in 2D at 400 poses, mid and ends.
// Rim: a sector of bead + wall, bought, drawn nominal; the hook rests DRAW_CLR above the rim's two top corners.
// Hook prints +y, standing on a flat slab-cut end; the eye is a horizontal teardrop pointing +y. Coupon: three 6 mm sections on one
//   spine, pocket and toe gap at nominal / -0.2 / +0.2 on the diameter, dots 1/2/3 on the top; prints -x on its outer face.
// No fit verified; every number below is geometry. The page draws its section from DERIVED, not from a mesh cut.
include <BOSL2/std.scad>
PRESET = "pail-5gal"; // preset key, see rim_presets()
RIM_ID = undef;       // mm inside diameter at the rim; 0 = straight rim; a taped rim overrides the preset
WALL_T = undef;       // mm wall thickness below the bead
BEAD_T = undef;       // mm bead thickness at the top, radial, wall included
BEAD_H = undef;       // mm bead drop below the rim top
LID_RISE = undef;     // mm a lid stack stands above the rim (Gamma): reported, not modelled
CLR = 0.3;            // mm per side: pocket over the bead's corners, toe tip off the wall
WIDTH = 20;           // mm along the rim; a curved rim caps it (rock bind)
HANG = undef;         // mm eye centre below the rim top; undef = BEAD_H + 28
PART = "all";         // hook | rim | coupon | all | none
POSE = 0;             // 0..1: seated -> rocked -> lifted clear
COUPON = false;       // coupon-only manifest and geometry; PART="coupon" also works
DRAW_CLR = 0.05;      // mm: the seated hook's gap above the rim's top corners
$fn = 96;
IN_T = 3.0; TOP_T = 3.5; LEG_T = 4.0; TOE_T = 4.0;   // mm: inner arc wall, roof, outer leg and strap, toe below the pocket
LIFT0 = 0.15; BIND_MAX = 0.25; EYE_D = 6.5;          // mm: extra lift at full rock; allowed end bind; eye hole
// key, rim_r (0 = straight), wall_t, bead_t, bead_h, lid_rise, source. Rows: G2-01 pail, G2-02 cup, G2-03 can, G2-05 gamma, G2-07 tote.
function rim_presets() = [
 ["pail-5gal", 148.5, 2.3, 5.0, 12.0, 0, "rimID297_INDEX;rest_ASSUMED"],   // wall from the survey's OD 11.87 in vs ID 297 (ASSUMED)
 ["paint-cup-32oz", 57.0, 0.8, 2.5, 4.0, 0, "ASSUMED"],                    // 32 oz mixing cup: rolled lip, ~4.5 in top
 ["paint-can-1gal", 79.5, 0.3, 4.5, 8.0, 0, "OD6.6in_survey;rest_ASSUMED"], // double-seam chime over 0.3 tinplate
 ["gamma-seal", 135.0, 5.0, 20.5, 25.0, 20, "ASSUMED"],                    // adapter collar + skirt; the pail's own bead is the wall under it
 ["tote", 0, 1.5, 3.0, 15.0, 0, "ASSUMED"]                                  // straight rim band ~3 x 15
];
function rim_preset(k) = let(r=[for(p=rim_presets()) if(p[0]==k) p])
 assert(len(r)==1, str("Unknown PRESET: ",k)) r[0];
// Public data API: [R, wt, bt, bh, lid, Rp, c, rock, psi, W, dmax, hang, src, measured]
function rim_spec(preset="pail-5gal", rim_id=undef, wall_t=undef, bead_t=undef, bead_h=undef, lid=undef, clr=0.3, width=20, hang=undef, draw_clr=0.05) =
 let(p=rim_preset(preset), R=is_undef(rim_id)?p[1]:rim_id/2, wt=is_undef(wall_t)?p[2]:wall_t, bt=is_undef(bead_t)?p[3]:bead_t,
     bh=is_undef(bead_h)?p[4]:bead_h, ld=is_undef(lid)?p[5]:lid,
     Rp=norm([bt/2,bh/2])+clr, c=sqrt(pow(Rp-draw_clr,2)-pow(bt/2,2)),
     a=bt/2-(wt+clr), b=sqrt(Rp*Rp-a*a),
     rock=max(30, 5*ceil((asin((bt/2+0.4)/Rp)+atan2(a,b))/5)),
     psi=max(0, rock-acos((bt/2+1)/Rp)+2),
     W=R==0?width:min(width, floor(2*sqrt(8*R*BIND_MAX/sin(rock)))/2),
     dmax=R==0?0:R-sqrt(R*R-pow(W/2,2)),
     hg=is_undef(hang)?bh+28:hang,
     meas=(is_undef(rim_id)&&is_undef(wall_t)&&is_undef(bead_t)&&is_undef(bead_h))?0:1)
 assert(R>=0 && wt>0 && bt>wt && bh>0 && clr>=0.1, "rim numbers: bead thicker than the wall, all positive, CLR >= 0.1")
 assert(bt-(wt+clr)>=0.8, "the toe would reach under 0.8 mm: the bead barely stands proud of the wall")
 [R, wt, bt, bh, ld, Rp, c, rock, psi, W, dmax, hg, is_undef(rim_id)&&is_undef(wall_t)&&is_undef(bead_t)&&is_undef(bead_h)?p[6]:"override", meas];
module rim_hook(PRESET=PRESET, RIM_ID=RIM_ID, WALL_T=WALL_T, BEAD_T=BEAD_T, BEAD_H=BEAD_H, LID_RISE=LID_RISE, CLR=CLR, WIDTH=WIDTH,
 HANG=HANG, PART=PART, POSE=POSE, COUPON=COUPON, DRAW_CLR=DRAW_CLR, EMIT=false, FACETS=96) {
 $fn = FACETS;
 d = rim_spec(PRESET, RIM_ID, WALL_T, BEAD_T, BEAD_H, LID_RISE, CLR, WIDTH, HANG, DRAW_CLR);
 R=d[0]; wt=d[1]; bt=d[2]; bh=d[3]; lid=d[4]; Rp=d[5]; c=d[6]; rock=d[7]; psi=d[8]; W=d[9]; dmax=d[10]; hang=d[11]; src=d[12];
 assert(POSE>=0 && POSE<=1);
 coupon = COUPON || PART=="coupon";
 x_left = bt/2-Rp-IN_T; x_right = bt/2+Rp+LEG_T; z_top = -c+Rp+TOP_T; z_bot = -c-Rp-TOE_T;
 toe_x = wt+CLR; z_m = -c+Rp*sin(psi);              // mouth top: the inner arc ends psi above the pocket's centreline
 gap_bot = Rp-norm([bt/2, bh-c]);                    // seated: pocket arc over the bead's bottom corners
 Lfree = c+Rp+TOE_T+3; k = dmax+LIFT0/sin(rock);
 phi = POSE<=0.5 ? rock*POSE/0.5 : rock;
 lift = k*sin(phi) + (POSE<=0.5 ? 0 : Lfree*(POSE-0.5)/0.5);
 env_h = hang+15; env_w = W/2+12;
 // a 2D profile in (x, z) -> a band along the rim over y in [y0, y1]: revolved about the container axis and slab-cut to
 // flat ends, or extruded straight when the rim is straight
 module band(y0, y1) {
  if (R > 0) intersection() {
   translate([-R,0,0]) rotate([0,0,(y0-2)/R*180/PI]) rotate_extrude(angle=(y1-y0+4)/R*180/PI, $fn=max($fn,240)) translate([R,0]) children();
   translate([-100, y0, -200]) cube([300, y1-y0, 400]);
  } else translate([0,y1,0]) rotate([90,0,0]) linear_extrude(height=y1-y0) children();
 }
 module hook2d(rp, tx, xr, strap=true) { difference() {
   offset(r=1.2) offset(delta=-1.2) union() {
    translate([x_left, z_bot]) square([xr-x_left, z_top-z_bot]);
    if (strap) translate([xr-LEG_T, -(hang+5)]) square([LEG_T, z_bot+hang+5+eps]);
   }
   translate([bt/2, -c]) circle(r=rp);
   translate([x_left-1, z_bot-1]) square([tx-x_left+1, z_m-z_bot+1]);
  } }
 module teardrop2d(dia) { hull() { circle(d=dia); translate([0,dia/2*sqrt(2)]) circle(r=0.01,$fn=4); } }   // 2D y -> world y
 module hook() { difference() {
   band(-W/2, W/2) hook2d(Rp, toe_x, x_right);
   translate([x_right-LEG_T-1, 0, -hang]) rotate([0,90,0]) linear_extrude(height=LEG_T+2) teardrop2d(EYE_D);   // point up the +y build
  } }
 module rim() { band(-env_w, env_w) union() {
   translate([0,-bh]) square([bt, bh]);
   translate([0,-env_h]) square([wt, env_h-bh+eps]);
  } }
 module posed() { translate([0,0,lift]) translate([bt/2,0,-c]) rotate([0,-phi,0]) translate([-bt/2,0,c]) children(); }
 module coupon_part() { sw = 6; pitch = 8; xr = bt/2+Rp+0.1+LEG_T;
  difference() {
   union() {
    for(i=[0:2]) let(dl=[0,-0.2,0.2][i]) band((i-1)*pitch-sw/2, (i-1)*pitch+sw/2) hook2d(Rp+dl/2, toe_x+dl/2, xr, strap=false);
    band(-pitch-sw/2, pitch+sw/2) translate([x_left, z_top-2.5]) square([xr-x_left, 2.5]);
   }
   for(i=[0:2]) for(j=[0:i]) translate([x_left+2.5+j*2, (i-1)*pitch, z_top-0.35]) cylinder(d=1, h=0.35+eps);
  } }
 if(coupon && (PART=="coupon" || PART=="all")) coupon_part();
 if(!coupon) {
  if(PART=="hook" || PART=="all") posed() hook();
  if(PART=="rim" || PART=="all") rim();
 }
 if(EMIT) echo("MANIFEST", coupon ?
  str("{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"-x\"},\"bought\":[],\"clr\":",CLR,"}") :
  str("{\"parts\":[\"hook\",\"rim\"],\"bear\":[[\"hook\",\"rim\"]],\"moves\":[\"hook\"],\"stays\":[\"rim\"],",
   "\"print\":{\"hook\":\"+y\"},\"bought\":[\"rim\"],\"clr\":",CLR,"}"));
 if(EMIT) echo(str("PRESETS=",[for(p=rim_presets()) p[0]]));
 if(EMIT) echo("DERIVED", str("preset=",PRESET," source=",src," measured=",d[13]," rim_r=",R," rim_id=",2*R," wall_t=",wt," bead_t=",bt," bead_h=",bh,
  " lid_rise=",lid," clr=",CLR," throat=",toe_x," toe_reach=",bt-toe_x," toe_face=",TOE_T," pocket_r=",Rp," pocket_depth=",c,
  " top_gap=",DRAW_CLR," bottom_gap=",gap_bot," width=",W," rock_deg=",rock," mouth_up_deg=",psi," rock_bind=",dmax*sin(rock),
  " lift_rock=",k*sin(rock)," lift_free=",Lfree," phi_now=",phi," lift_now=",lift," hang=",hang," eye_d=",EYE_D,
  " x_left=",x_left," x_right=",x_right," z_top=",z_top," z_bot=",z_bot," mouth_z=",z_m," in_t=",IN_T," top_t=",TOP_T," leg_t=",LEG_T," toe_t=",TOE_T,
  " rim_len=",2*env_w," rim_depth=",env_h," fit_verified=0 mesh_gate_run=0 coupon_delta=[0,-0.2,0.2]"));
}
rim_hook(EMIT=true, FACETS=$fn);
