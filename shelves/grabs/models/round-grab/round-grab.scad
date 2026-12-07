eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G3-02 G3-03 G3-04 G3-05 G3-06 G4-05 G4-06 round-grab: a printed grab on a round bought object (2026-09-25).
// One number: the outside diameter. PRESET (research/libraries-2026-09-24.md: ASTM D1785 PVC, CTS copper=PEX,
//   ANSI C80.3 EMT, nominal dowel; hose body and broom handle ASSUMED) or OD overrides it.
// MODE clip: a C on a base with two #8 holes; the mouth is OD*(1-GRIP) so the JAWS FLEX to let the tube in.
//   Drawn deflected per POSE (SOLID-SPEC keyframes): each arm bends from where it leaves the base with a
//   uniform added curvature (constant-moment shape), the least that clears the descending tube by G0.
//   Not an elastic solution: no force, no stress, no modulus. The three-mouth coupon decides the snap.
// MODE saddle: a rigid strap over the tube on a board, two bought #8 pan screws through its ears; rigid on
//   purpose (bore = OD+2CLR, ears bottom on the board), no preload claimed. Screws cut their own thread: the
//   board is drawn with major-diameter holes. MODE split: a two-piece collar, two bought M4 bolts into M4
//   nuts pocketed corner-up under the lower ears; SPLIT_GAP stays between the halves so it can squeeze.
// POSE 0..1: clip = tube on the jaw leads -> seated at pose SEAT_AT, then held (the gate's proof the jaws
//   return); saddle = strap and screws lifted -> ears on the board; split = upper open OPEN_B -> closed.
// Tube, board, screws, bolts, nuts: bought envelopes drawn DRAW_CLR under. Print every grab -y, standing on an
//   end: the tube axis is Y, so the layers run round the C and across every jaw; the teardrop holes point up.
// Coupon: three 5 mm clips on one runner, bore AND mouth at nominal / -0.2 / +0.2; dots 1/2/3 on the runner. It
//   prints ON THE RUNNER (+z), layers across the jaws: it tests the mouth and bore, not the clip's snap stiffness.
// No fit verified; no snap force asserted. The page draws its own section from DERIVED, not a mesh cut.
include <BOSL2/std.scad>
PRESET = "pvc-3/4";   // preset key, see round_presets()
OD = undef;           // mm outside diameter; a taped object overrides the preset
MODE = "clip";        // clip | saddle | split
CLR = 0.12;           // mm radial: bore over the object's radius
GRIP = 0.15;          // clip: the mouth is this fraction narrower than OD
WALL = undef;         // mm ring wall; undef = 0.11*OD clamped 2.4..4.5
WIDTH = undef;        // mm along the axis; undef = 0.5*OD clamped 12..20 (split: >= 14 for the nut)
G0 = 0.05;            // mm: the jaw clears the descending tube by this (drawn tube is DRAW_CLR under, too)
SEAT_AT = 0.8;        // clip: pose at which the tube is seated; the rest of the stroke is the clip at rest
SPLIT_GAP = 1.0;      // mm between the collar halves when closed
OPEN_B = 5;           // mm the split's upper half is raised at POSE 0
PART = "all";         // grab | lower | tube | board | screw1 | screw2 | bolt1 | bolt2 | nut1 | nut2 | coupon | all | none
POSE = 0;             // 0..1
COUPON = false;       // coupon-only manifest and geometry; PART="coupon" also works
DRAW_CLR = 0.05;      // mm: bought envelopes drawn this far under nominal; printed parts stay nominal
$fn = 96;
// key, OD mm, source. in->mm exact. Rows: G3-02 pvc, G3-03/04 cts (copper K/L/M and PEX share these ODs),
// G3-06 emt, G3-05 hose, G4-05 broom, G4-06 dowel.
function round_presets() = [
 ["pvc-1/2", 0.840*25.4, "ASTM_D1785"], ["pvc-3/4", 1.050*25.4, "ASTM_D1785"], ["pvc-1", 1.315*25.4, "ASTM_D1785"],
 ["pvc-1-1/4", 1.660*25.4, "ASTM_D1785"], ["pvc-1-1/2", 1.900*25.4, "ASTM_D1785"], ["pvc-2", 2.375*25.4, "ASTM_D1785"],
 ["cts-1/2", 0.625*25.4, "CTS_copper=PEX"], ["cts-3/4", 0.875*25.4, "CTS_copper=PEX"], ["cts-1", 1.125*25.4, "CTS_copper=PEX"],
 ["emt-1/2", 0.706*25.4, "ANSI_C80.3"], ["emt-3/4", 0.922*25.4, "ANSI_C80.3"], ["emt-1", 1.163*25.4, "ANSI_C80.3"],
 ["hose-5/8", 24, "ASSUMED_body"], ["broom", 24, "ASSUMED_15/16-1-1/8in"],
 ["dowel-1/2", 12.7, "nominal_runs_under"], ["dowel-3/4", 19.05, "nominal_runs_under"], ["dowel-1", 25.4, "nominal_runs_under"]
];
function round_preset(k) = let(r=[for(p=round_presets()) if(p[0]==k) p])
 assert(len(r)==1, str("Unknown PRESET: ",k)) r[0];
// Public data API: [OD, source, wall, width, bore radius]
function round_spec(preset="pvc-3/4", od=undef, mode="clip", clr=0.12, wall=undef, width=undef) =
 let(p=round_preset(preset), d=is_undef(od)?p[1]:od,
     w=is_undef(wall)?max(2.4,min(4.5,0.11*d)):wall,
     b0=is_undef(width)?max(12,min(20,0.5*d)):width, b=mode=="split"?max(b0,14):b0)
 assert(mode=="clip" || mode=="saddle" || mode=="split", "MODE is clip, saddle or split")
 [d, is_undef(od)?p[2]:"override", w, b, d/2+clr];
function rotv(v,a) = [v[0]*cos(a)-v[1]*sin(a), v[0]*sin(a)+v[1]*cos(a)];
function mx(L) = [for(p=L) [-p[0],p[1]]];
function tail(L) = [for(i=[1:len(L)-1]) L[i]];
function seg_dist(p,a,b) = let(ab=b-a, t=max(0,min(1,((p-a)*ab)/(ab*ab)))) norm(p-(a+t*ab));
// Jaw geometry G = [rb, w, th_root, th_bevel, angs]. The right arm is sampled from the bottom (-90) to the tip;
// arm(G,k) returns [inner, outer] polylines with the arm bent k deg per mm of arc beyond the root, clockwise.
function jaw_geo(rb, w, grip, rt) = let(
  r=rb+w, am=asin(rt*(1-grip)/rb), th_tip=90-am, bury=0.2*w,
  th_root=-90+acos((rb+bury)/r), th_b=th_tip-(0.6*w)/r*180/PI,
  a1=[for(i=[0:ceil((th_b+90)/2.5)]) -90+(th_b+90)*i/ceil((th_b+90)/2.5)],
  angs=concat(a1, [(th_b+th_tip)/2, th_tip]))
  [rb, w, th_root, th_b, angs, am, bury];
function arm(G,k) = let(rb=G[0], w=G[1], rc=rb+w/2, thr=G[2], thb=G[3], angs=G[4], n=len(angs),
  rho=function(th) -k*rc*max(0,th-thr)*PI/180,
  segs=[for(i=[1:n-1]) let(a0=angs[i-1],a1=angs[i],am=(a0+a1)/2,c=2*rc*sin((a1-a0)/2)) c*rotv([-sin(am),cos(am)],rho(am))],
  pts=cumsum(concat([[rc*cos(angs[0]),rc*sin(angs[0])]],segs)),
  nrm=[for(i=[0:n-1]) rotv([cos(angs[i]),sin(angs[i])],rho(angs[i]))])
  [[for(i=[0:n-1]) pts[i]-w/2*nrm[i]], [for(i=[0:n-1]) if(angs[i]<=thb+1e-9) pts[i]+w/2*nrm[i]]];
function clear_k(G,k,c) = let(A=arm(G,k), inn=A[0], out=A[1])
  min(concat([for(p=inn) norm(p-c)], [seg_dist(c, last(out), last(inn))]));
function need_k(G,c,target,K=1.0,n=40) = let(
  coarse=[for(i=[0:n]) let(k=K*i/n) if(clear_k(G,k,c)>=target) k])
  assert(len(coarse)>0, "the jaws cannot open enough: raise K or lower GRIP")
  let(kc=coarse[0], lo=max(0,kc-K/n), fine=[for(i=[0:n]) let(k=lo+(kc-lo)*i/n) if(clear_k(G,k,c)>=target) k]) fine[0];
function y0_solve(G,target,lo,hi,n=40) = n==0 ? hi : let(m=(lo+hi)/2)
  clear_k(G,0,[0,m])>=target ? y0_solve(G,target,lo,m,n-1) : y0_solve(G,target,m,hi,n-1);
function clip_poly(G,k) = let(A=arm(G,k), inn=A[0], out=A[1])
  concat(reverse(mx(out)), tail(out), reverse(inn), tail(mx(inn)));
module round_grab(PRESET=PRESET, OD=OD, MODE=MODE, CLR=CLR, GRIP=GRIP, WALL=WALL, WIDTH=WIDTH, G0=G0, SEAT_AT=SEAT_AT,
 SPLIT_GAP=SPLIT_GAP, OPEN_B=OPEN_B, PART=PART, POSE=POSE, COUPON=COUPON, DRAW_CLR=DRAW_CLR, EMIT=false, FACETS=96) {
 $fn = FACETS;
 d = round_spec(PRESET, OD, MODE, CLR, WALL, WIDTH);
 od = d[0]; src = d[1]; w = d[2]; b = d[3]; rb = d[4]; rt = od/2; r = rb+w;
 coupon = COUPON || PART=="coupon";
 clip = MODE=="clip"; saddle = MODE=="saddle"; split = MODE=="split";
 assert(POSE>=0 && POSE<=1 && od>=8 && od<=80 && CLR>=0.05 && GRIP>0.05 && GRIP<0.4 && G0>0 && SEAT_AT>0.5 && SEAT_AT<0.95);
 lt = b+10;                                   // drawn tube length: a stub, so the jaws read past its end
 // #8 wood screw (ASME B18.6.1 via the survey): major 4.17, pan head 8.0 x 2.4 (0.292-0.332 in range), clearance 11/64 in
 sd = 0.164*25.4; sh = 11/64*25.4; hd = 8.0; ht = 2.4; sl = 0.75*25.4;
 xh = r+2+sh/2; xe = xh+sh/2+2.5;             // screw hole and ear end, both base modes
 // base plate (clip): top buried 0.8 w into the ring bottom, so the arms root where the ring leaves it
 bury = 0.2*w; y_pt = -(rb+bury); tp = w;
 // clip jaws
 G = jaw_geo(rb, w, GRIP, rt); am = G[5]; th_root = G[2]; th_tip = 90-am;
 mouth = 2*rb*sin(am);
 y0 = y0_solve(G, rt+G0+1e-4, rb*cos(am), r+rt+1);
 arm_len = (rb+w/2)*(th_tip-th_root)*PI/180;
 tube_y = function(p) y0-(y0+CLR)*min(p/SEAT_AT,1);
 k_of = function(p) let(c=[0,tube_y(p)]) (c[1]<=-CLR+1e-6) ? 0 : need_k(G, c, rt+G0, 45/arm_len);   // scan up to 45 deg of tip rotation
 k_now = clip ? k_of(POSE) : 0;
 tip0 = last(arm(G,0)[0]);
 tip_disp = function(k) norm(last(arm(G,k)[0])-tip0);
 sweep = clip && EMIT ? [for(i=[0:20]) let(p=i/20, k=k_of(p)) [p, tip_disp(k), k]] : [];
 flex_max = len(sweep) ? max([for(s=sweep) s[1]]) : 0;
 flex_at = len(sweep) ? [for(s=sweep) if(s[1]==flex_max) s[0]][0] : 0;
 k_max = len(sweep) ? max([for(s=sweep) s[2]]) : 0;
 tip_rot_max = k_max*arm_len;                              // deg the jaw tip turns at the snap
 strain_pct = k_max*PI/180*w/2*100;                        // outer-fibre strain of the drawn curvature: geometry, not a material claim
 // saddle
 tb = 20; l0 = sl-w+1; lift = l0*(1-POSE);  // strap and screws lifted; screw tips 1 mm clear of the board at POSE 0
 y_board = -rt-DRAW_CLR;                      // board top, drawn under the tube's seat
 // split collar
 g = SPLIT_GAP; te_u = 5; nut_af = 7; nut_t = 3.2; pk_af = nut_af+0.2; pk_d = nut_t+0.2; te_l = pk_d+3;
 bd = 4; bh = 7; bht = 4; bl = 16; bhole = 4.4; xb = r+1.5+pk_af/2; xeb = xb+pk_af/sqrt(3)+2.5;
 rise = OPEN_B*(1-POSE); y_head = g/2+te_u+rise; y_nut_top = -g/2-te_l+pk_d-DRAW_CLR;
 tube_c = clip ? [0,tube_y(POSE)] : saddle ? [0,0] : [0,-CLR];   // clip: descending; split: resting on the bore bottom
 tube_vol = PI*pow(rt-DRAW_CLR,2)*lt;
 module along_y(y_top, len) { translate([0,y_top,0]) rotate([90,0,0]) linear_extrude(height=len) children(); }   // 2D v -> world +z
 module teardrop2d(dia) { hull() { circle(d=dia); translate([0,dia/2*sqrt(2)]) circle(r=0.01,$fn=4); } }
 module hex2d(af) { rotate(30) circle(r=af/sqrt(3), $fn=6); }   // corner up when extruded along y
 module ring2d(rin, rout, ymin=-1e3, ymax=1e3) { intersection() { difference() { circle(r=rout); circle(r=rin); }
   translate([-rout-1, ymin]) square([2*rout+2, ymax-ymin]); } }
 module base(half_w) { difference() {
   translate([-half_w, y_pt-tp, -b/2]) cube([2*half_w, tp, b]);
   for(m=[-1,1]) translate([m*xh,0,0]) along_y(y_pt+eps, tp+2*eps) teardrop2d(sh); } }
 module clip_grab(k) { union() { linear_extrude(height=b, center=true) polygon(clip_poly(G, k)); base(xe); } }
 module tube() { translate([tube_c[0], tube_c[1], 0]) cylinder(r=rt-DRAW_CLR, h=lt, center=true); }
 module strap() { translate([0,lift,0]) difference() { linear_extrude(height=b, center=true) union() {
     ring2d(rb, r, 0, r+1);
     for(m=[-1,1]) { translate([m>0?rb:-r, -rt]) square([w, rt+eps]); translate([m>0?rb:-xe, -rt]) square([xe-rb, w]); } }
   for(m=[-1,1]) translate([m*xh,0,0]) along_y(-rt+w+eps, w+2*eps) teardrop2d(sh); } }
 module screw(m) { translate([m*xh, -rt+w+lift, 0]) { along_y(ht/2, sl+ht/2-eps) circle(d=sd-2*DRAW_CLR); along_y(ht, ht-DRAW_CLR) circle(d=hd); } }
 module board() { difference() {
   translate([-(xe+6), y_board-tb, -(b/2+10)]) cube([2*(xe+6), tb, b+20]);
   for(m=[-1,1]) translate([m*xh,0,0]) along_y(y_board+eps, sl-w+1+eps) circle(d=sd); } }   // the screw's own major-diameter thread envelope
 module upper() { translate([0,rise,0]) difference() { linear_extrude(height=b, center=true) union() {
     ring2d(rb, r, g/2, r+1); for(m=[-1,1]) translate([m>0?rb:-xeb, g/2]) square([xeb-rb, te_u]); }
   for(m=[-1,1]) translate([m*xb,0,0]) along_y(g/2+te_u+eps, te_u+2*eps) teardrop2d(bhole); } }
 module lower() { difference() { linear_extrude(height=b, center=true) union() {
     ring2d(rb, r, -r-1, -g/2); for(m=[-1,1]) translate([m>0?rb:-xeb, -g/2-te_l]) square([xeb-rb, te_l]); }
   for(m=[-1,1]) translate([m*xb,0,0]) { along_y(-g/2+eps, te_l+2*eps) teardrop2d(bhole); along_y(-g/2-te_l+pk_d, pk_d+eps) hex2d(pk_af); } } }
 module bolt(m) { translate([m*xb, y_head, 0]) { along_y(bht/2, bl+bht/2) circle(d=bd-2*DRAW_CLR); along_y(bht, bht-DRAW_CLR) circle(d=bh-2*DRAW_CLR); } }
 module nut(m) { translate([m*xb, y_nut_top, 0]) along_y(0, nut_t-DRAW_CLR) difference() { hex2d(nut_af-2*DRAW_CLR); circle(d=bd); } }
 module coupon_part() { bc = 5; pitch = 6; hw = r+3.5;
  difference() {
   union() {
    for(i=[0:2]) let(dl=[0,-0.2,0.2][i], Gi=jaw_geo(rb+dl/2, w, 1-(mouth+dl)/od, rt))
     translate([0,0,(i-1)*pitch]) linear_extrude(height=bc, center=true) polygon(clip_poly(Gi, 0));
    translate([-hw, y_pt-2.4, -pitch*1.5]) cube([2*hw, 2.4, pitch*3]);
   }
   for(i=[0:2]) for(j=[0:i]) translate([r+0.8+j*1.8, y_pt-eps, (i-1)*pitch]) rotate([-90,0,0]) cylinder(d=1, h=0.4+eps);
  } }
 // Built with the mouth at +y and the tube axis Z, then turned so the mouth is +z and the tube runs along Y:
 // the page's up is Z. Every 'y' in DERIVED is this pre-turn coordinate, i.e. world Z.
 rotate([90,0,0]) {
 if(coupon && (PART=="coupon" || PART=="all")) coupon_part();
 if(!coupon) {
  if(PART=="grab" || PART=="all") { if(clip) clip_grab(k_now); else if(saddle) strap(); else upper(); }
  if(PART=="tube" || PART=="all") tube();
  if(saddle && (PART=="board" || PART=="all")) board();
  if(saddle && (PART=="screw1" || PART=="all")) screw(1);
  if(saddle && (PART=="screw2" || PART=="all")) screw(-1);
  if(split && (PART=="lower" || PART=="all")) lower();
  if(split && (PART=="bolt1" || PART=="all")) bolt(1);
  if(split && (PART=="bolt2" || PART=="all")) bolt(-1);
  if(split && (PART=="nut1" || PART=="all")) nut(1);
  if(split && (PART=="nut2" || PART=="all")) nut(-1);
 }
 }
 if(EMIT) echo("MANIFEST", coupon ?
  "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":0.12}" :
  clip ? str("{\"parts\":[\"grab\",\"tube\"],\"bear\":[[\"grab\",\"tube\"]],\"moves\":[\"tube\",\"grab\"],\"stays\":[\"grab\"],",
   "\"motion_windows\":{\"grab_moves\":[0,",SEAT_AT,"],\"grab_stays\":[[",SEAT_AT,",1]]},",
   "\"print\":{\"grab\":\"-y\"},\"bought\":[\"tube\"],\"clr\":",CLR,",\"analytic\":{\"tube\":",tube_vol,"}}") :
  saddle ? str("{\"parts\":[\"grab\",\"tube\",\"board\",\"screw1\",\"screw2\"],\"bear\":[[\"tube\",\"board\"],[\"screw1\",\"grab\"],[\"screw2\",\"grab\"]],",
   "\"moves\":[\"grab\",\"screw1\",\"screw2\"],\"stays\":[\"tube\",\"board\"],\"print\":{\"grab\":\"-y\"},",
   "\"bought\":[\"tube\",\"board\",\"screw1\",\"screw2\"],\"clr\":",CLR,",\"analytic\":{\"tube\":",tube_vol,"}}") :
  str("{\"parts\":[\"grab\",\"lower\",\"tube\",\"bolt1\",\"bolt2\",\"nut1\",\"nut2\"],",
   "\"bear\":[[\"tube\",\"lower\"],[\"bolt1\",\"nut1\"],[\"bolt2\",\"nut2\"],[\"nut1\",\"lower\"],[\"nut2\",\"lower\"]],",
   "\"moves\":[\"grab\",\"bolt1\",\"bolt2\"],\"stays\":[\"lower\",\"tube\",\"nut1\",\"nut2\"],\"print\":{\"grab\":\"-y\",\"lower\":\"-y\"},",
   "\"bought\":[\"tube\",\"bolt1\",\"bolt2\",\"nut1\",\"nut2\"],\"clr\":",CLR,",\"analytic\":{\"tube\":",tube_vol,"}}"));
 if(EMIT) echo(str("PRESETS=",[for(p=round_presets()) p[0]]));
 if(EMIT) echo("DERIVED", str("mode=",MODE," preset=",PRESET," od=",od," od_source=",src," clr=",CLR," bore=",2*rb,
  " wall=",w," width=",b," r_out=",r," tube_len=",lt," tube_y_now=",tube_c[1]," tube_seat_y=",saddle?0:-CLR,
  " grip=",GRIP," mouth=",mouth," mouth_half_deg=",am," root_deg=",th_root," arm_len=",arm_len," lead=",0.6*w,
  " tube_open_y=",y0," seat_at=",SEAT_AT," flex_tip_max=",flex_max," flex_at=",flex_at," bend_deg_per_mm=",k_now,
  " tip_rot_max_deg=",tip_rot_max," bend_strain_pct=",strain_pct,
  " tip_x=",tip0[0]," tip_y=",tip0[1]," base_top_y=",y_pt," base_t=",tp," base_bottom_y=",y_pt-tp," hole_x=",xh," hole_d=",sh," ear_end_x=",xe,
  " screw=#8x3/4_pan screw_d=",sd," screw_l=",sl," head_d=",hd," head_t=",ht," screw_stroke=",l0," board_top_y=",y_board," board_t=",tb,
  " split_gap=",g," open_b=",OPEN_B," upper_ear_t=",te_u," lower_ear_t=",te_l," bolt_x=",xb," bolt_ear_end_x=",xeb,
  " bolt=M4x16_socket bolt_d=",bd," bolt_l=",bl," bolt_head_d=",bh," bolt_head_t=",bht," bolt_hole=",bhole," bolt_stroke=",OPEN_B,
  " nut=M4_hex_7AF_3.2 nut_af=",nut_af," nut_t=",nut_t," pocket_af=",pk_af," pocket_d=",pk_d," nut_top_y=",y_nut_top,
  " fit_verified=0 mesh_gate_run=0 coupon_delta=[0,-0.2,0.2]"));
}
round_grab(EMIT=true, FACETS=$fn);
