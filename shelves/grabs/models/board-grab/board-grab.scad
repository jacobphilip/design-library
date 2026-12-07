eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G4-01 G4-02 G4-03 G4-04 board-grab: a printed grab on the edge of lumber or sheet as found (2026-09-24).
// MODE channel: a U pressed onto the edge. Two lands by the floor locate the faces at CLR; two ribs by the
//   mouth bite INTERF into them. The cheeks FLEX: drawn deflected per POSE (SOLID-SPEC keyframes) so the
//   ribs ride their lead ramps without entering the board. Veneer crush is not drawn; the cheek takes it all.
// MODE jaw: a C-jaw. Board on the fixed face, closed by a bought M6 thumbscrew through a bought M6 nut in
//   a pocket on the arm's inner face (the load pushes the nut onto its floor). Rigid: the screw slides.
// POSE 0..1: channel = the grab pressing up the edge, ribs on the corner -> edge on the floor;
//   jaw = the screw closing, clear of the widest board in the window -> on the board face.
// Presets, research/libraries-2026-09-24.md: PS 20 lumber, APA PS 1 plywood; ripped-2x is the
//   framing-stud-jig window 36.8-39.6 (default mid); sheet-15/32 is ASSUMED. T / W override any preset.
// Board, screw, nut: bought envelopes drawn DRAW_CLR under; threads omitted. Load: rib or screw tip ->
//   board face -> land or fixed face; board edge -> floor. Native primitives only; no library needed.
// Print: channel and coupon on an END (+y: layers cross the flexing cheek); jaw on its back (+z).
// Coupon (channel, this preset): three 10 mm lengths fitting T, T-0.2, T+0.2; dots 1/2/3 on the floor.
// No fit verified; the coupon decides. The page draws its own section from DERIVED, not a mesh cut.
PRESET = "ply-23/32"; // preset key, see board_presets()
T = undef;            // mm thickness; a taped board overrides the preset
W = undef;            // mm width; drawn envelope only, overrides the preset
MODE = "channel";     // channel | jaw
CLR = 0.2;            // mm per face: the located fit (channel lands, jaw fixed face)
INTERF = 0.3;         // mm across the board: rib bite in channel mode (0.15 a side)
STAND = 1.2;          // mm cheek stand-off from the board face, so the rib reads
WALL = 3.2;           // mm cheek and floor (8 lines of 0.4)
LEN = 40;             // mm channel length along the edge
JAW_DEPTH = 25;       // mm the jaw's reach up the board
JAW_LEN = 30;         // mm the jaw's width along the edge
OPEN = 1.0;           // mm screw tip clear of the widest board in the window at POSE 0
PART = "all";         // grab | board | screw | nut | coupon | all | none
POSE = 0;             // 0..1
COUPON = false;       // coupon-only manifest and geometry; PART="coupon" also works
DRAW_CLR = 0.05;      // mm: bought envelopes drawn this far under nominal; printed parts stay nominal
$fn = 96;
// key, T mm, W mm (undef = measure; drawn only), accepts lo, accepts hi (jaw window), source
function board_presets() = [
 ["ripped-2x", 38.2, undef, 36.8, 39.6, "window_36.8-39.6_stud-jig"], // G4-01: mid-window default; W: measure
 ["2x-s4s", 38.1, 88.9, undef, undef, "PS20"],                        // 1.5 x 3.5 in
 ["ply-23/32", 18.26, undef, undef, undef, "APA_PS1"],                // G4-02: 23/32 in
 ["1x4", 19.05, 88.9, undef, undef, "PS20"],                          // G4-03: 3/4 x 3.5 in
 ["1x6", 19.05, 139.7, undef, undef, "PS20"],                         // G4-03: 3/4 x 5.5 in
 ["sheet-15/32", 11.9, undef, undef, undef, "ASSUMED"]                // G4-04: half-inch class, 15/32 in ASSUMED
];
function board_preset(k) = let(r=[for(p=board_presets()) if(p[0]==k) p])
 assert(len(r)==1, str("Unknown PRESET: ",k)) r[0];
// Public data API: [T, W(undef ok), accepts_lo, accepts_hi, mode, source]
function board_spec(preset="ply-23/32", t=undef, w=undef, mode="channel", clr=0.2, interf=0.3) =
 let(p=board_preset(preset), tt=is_undef(t)?p[1]:t, ww=is_undef(w)?p[2]:w, jaw=mode=="jaw")
 assert(mode=="channel" || mode=="jaw", "MODE is channel or jaw")
 [tt, ww, jaw ? (is_undef(p[3]) ? tt-1.5 : p[3]) : tt-interf,
  jaw ? (is_undef(p[4]) ? tt+0.5 : p[4]) : tt+2*clr, mode, is_undef(t) ? p[5] : "override"];
module board_grab(PRESET=PRESET, T=T, W=W, MODE=MODE, CLR=CLR, INTERF=INTERF, STAND=STAND, WALL=WALL,
 LEN=LEN, JAW_DEPTH=JAW_DEPTH, JAW_LEN=JAW_LEN, OPEN=OPEN, PART=PART, POSE=POSE, COUPON=COUPON,
 DRAW_CLR=DRAW_CLR, EMIT=false, FACETS=96) {
 $fn = FACETS;
 d = board_spec(PRESET, T, W, MODE, CLR, INTERF);
 t = d[0]; w = d[1]; lo = d[2]; hi = d[3]; src = d[5];
 jaw = MODE=="jaw";
 coupon = COUPON || PART=="coupon";
 assert(POSE>=0 && POSE<=1 && t>=6 && t<=60 && CLR>=0.1 && INTERF>=0.1 && STAND>=INTERF/2+0.5);
 assert(!jaw || (t>=lo && t<=hi), "T is outside this jaw's window");
 bh = is_undef(w) ? 40 : min(w,50);   // drawn board height; a sheet or a wide board continues past it
 bl = (jaw ? JAW_LEN : LEN) + 40;      // drawn board length along the edge
 // channel: grab frame has the floor bottom at z=0, the channel along y
 half = t/2 + STAND; floor_t = WALL; cheek_h = floor_t + max(14, 0.75*t);
 xc = STAND + INTERF/2; flat = 0.8;
 z_top = cheek_h - 2.5; z2 = z_top - xc; z1 = z2 - flat; z_und = z1 - xc;
 land_p = STAND - CLR; land_top = floor_t + 4;
 assert(land_top + land_p + 1 < z_und, "lands must clear the ribs");
 g0 = -(z_top - STAND); g1 = -floor_t; stroke = g1 - g0;   // grab world z: corner on the ramps -> edge on the floor
 g = g0 + POSE*stroke; zb = -g;                            // board bottom in the grab frame
 need = zb >= z_top ? 0 : zb >= z2 ? max(0, (z_top - zb) - STAND) : INTERF/2;   // rib clearance the pose needs
 zh = max(zb, z1);
 theta = atan(need/(zh - floor_t));                        // cheek deflection, deg, about its root
 theta_full = atan((INTERF/2)/(z1 - floor_t));
 // jaw: world frame has the fixed face at x=0, the throat floor at z=0
 jaw_t = 5; back_t = 6; nut_af = 10; nut_m = 5.2; pocket_af = nut_af + 0.2; pocket_d = nut_m + 0.2;
 arm_t = pocket_d + 3.6; x_ai = hi + 1; x_ao = x_ai + arm_t; z_s = JAW_DEPTH/2; bore = 6.4;
 screw_d = 6; screw_l = 25; head_d = 18; head_t = 5;
 x_tip0 = hi + OPEN; stroke_j = x_tip0 - t; x_tip = x_tip0 - POSE*stroke_j;
 assert(!jaw || lo + screw_l > x_ao + 2, "the screw head would meet the arm before the thinnest board");
 assert(!jaw || JAW_LEN >= pocket_af/cos(30) + 12, "arm too narrow around the nut pocket");
 board_vol = (t-2*DRAW_CLR)*(bl-2*DRAW_CLR)*(bh-2*DRAW_CLR);
 module cheek(h, len, th) {   // the +x cheek: inner face at x=h, sheared outward th deg from its root; rib and land turn with it
  dx = (cheek_h - floor_t)*tan(th);
  hull() {
   translate([h, -len/2, floor_t-1]) cube([WALL, len, 1]);
   translate([h+dx, -len/2, cheek_h-1]) cube([WALL, len, 1]);
  }
  translate([h,0,floor_t]) rotate([0,th,0]) translate([-h,0,-floor_t]) rotate([90,0,0])
   linear_extrude(height=len, center=true) {
    polygon([[h+0.5, z_und-0.5], [h-xc, z1], [h-xc, z2], [h+0.5, z_top+0.5]]);                  // rib, 45 deg lead and heel
    polygon([[h+0.5, floor_t-0.5], [h-land_p, floor_t-0.5], [h-land_p, land_top], [h, land_top+land_p],
             [h+0.5, land_top+land_p+0.5]]);                                                     // land
   }
 }
 module channel_body(h, len, th) {
  translate([-(h+WALL), -len/2, 0]) cube([2*(h+WALL), len, floor_t]);
  cheek(h, len, th);
  mirror([1,0,0]) cheek(h, len, th);
 }
 module board() {
  translate([(jaw ? 0 : -t/2)+DRAW_CLR, -bl/2+DRAW_CLR, DRAW_CLR]) cube([t-2*DRAW_CLR, bl-2*DRAW_CLR, bh-2*DRAW_CLR]);
 }
 module hexx(af, h, x0) { translate([x0,0,z_s]) rotate([0,90,0]) cylinder(r=af/sqrt(3), h=h, $fn=6); }   // corner up: no flat roof to bridge when printed +z
 module jaw_body() {
  difference() {
   union() {
    translate([-jaw_t, -JAW_LEN/2, -back_t]) cube([jaw_t, JAW_LEN, back_t+JAW_DEPTH]);   // fixed jaw
    translate([-jaw_t, -JAW_LEN/2, -back_t]) cube([x_ao+jaw_t, JAW_LEN, back_t]);       // back: the throat floor
    translate([x_ai, -JAW_LEN/2, -back_t]) cube([arm_t, JAW_LEN, back_t+JAW_DEPTH]);    // arm with the nut pocket
   }
   hexx(pocket_af, pocket_d+eps, x_ai-eps);
   translate([x_ai-eps, 0, z_s]) rotate([0,90,0]) cylinder(d=bore, h=arm_t+2*eps);
  }
 }
 module nut() {
  difference() {
   hexx(nut_af-2*DRAW_CLR, nut_m-DRAW_CLR, x_ai+pocket_d-nut_m);
   translate([x_ai, 0, z_s]) rotate([0,90,0]) cylinder(d=screw_d, h=pocket_d+eps);
  }
 }
 module screw() {
  translate([x_tip, 0, z_s]) rotate([0,90,0]) {
   cylinder(d=screw_d-2*DRAW_CLR, h=screw_l+eps);
   translate([0,0,screw_l]) cylinder(d=head_d, h=head_t);
  }
 }
 module coupon_part() {
  seg = 10;
  difference() {
   for(i=[0:2]) translate([0,(i-1)*seg,0]) channel_body(half+[0,-0.1,0.1][i], seg+2*eps, 0);
   for(i=[0:2]) for(j=[0:i]) translate([(j-i/2)*2.5, (i-1)*seg, -eps]) cylinder(d=1.2, h=0.4+eps);
  }
 }
 if(coupon && (PART=="coupon" || PART=="all")) coupon_part();
 if(!coupon) {
  if(PART=="grab" || PART=="all") { if(jaw) jaw_body(); else translate([0,0,g]) channel_body(half, LEN, theta); }
  if(PART=="board" || PART=="all") board();
  if(jaw && (PART=="screw" || PART=="all")) screw();
  if(jaw && (PART=="nut" || PART=="all")) nut();
 }
 if(EMIT) echo("MANIFEST", coupon ?
  "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+y\"},\"bought\":[],\"clr\":0.2}" :
  jaw ? str("{\"parts\":[\"grab\",\"board\",\"screw\",\"nut\"],\"bear\":[[\"grab\",\"board\"],[\"grab\",\"nut\"],[\"nut\",\"screw\"]],",
   "\"moves\":[\"screw\"],\"stays\":[\"grab\",\"board\",\"nut\"],\"print\":{\"grab\":\"+z\"},\"bought\":[\"board\",\"screw\",\"nut\"],",
   "\"clr\":",CLR,",\"analytic\":{\"board\":",board_vol,"}}") :
  str("{\"parts\":[\"grab\",\"board\"],\"bear\":[[\"grab\",\"board\"]],\"moves\":[\"grab\"],\"stays\":[\"board\"],",
   "\"print\":{\"grab\":\"+y\"},\"bought\":[\"board\"],\"clr\":",CLR,",\"analytic\":{\"board\":",board_vol,"}}"));
 if(EMIT) echo(str("PRESETS=",[for(p=board_presets()) p[0]]));
 if(EMIT) echo("DERIVED", str("mode=",MODE," preset=",PRESET," T=",t," T_source=",src,
  " W=",is_undef(w)?0:w," W_measure=",is_undef(w)?1:0," board_h_drawn=",bh," board_l_drawn=",bl,
  " accepts_lo=",lo," accepts_hi=",hi," clr=",CLR,
  " inside=",2*half," outer=",2*(half+WALL)," wall=",WALL," floor_t=",floor_t," cheek_h=",cheek_h," len=",LEN,
  " stand=",STAND," rib_bite=",INTERF," rib_proud=",xc," rib_top_z=",z_top," crest_top_z=",z2," crest_bot_z=",z1,
  " rib_root_z=",z_und," land_proud=",land_p," land_top_z=",land_top," stroke=",stroke,
  " flex_deg=",theta_full," flex_tip_mm=",(cheek_h-floor_t)*tan(theta_full),
  " jaw_depth=",JAW_DEPTH," jaw_len=",JAW_LEN," fixed_t=",jaw_t," back_t=",back_t," arm_t=",arm_t,
  " arm_in_x=",x_ai," arm_out_x=",x_ao," screw_z=",z_s," bore=",bore," pocket_af=",pocket_af," pocket_depth=",pocket_d,
  " pocket_corner=",pocket_af/sqrt(3)," nut=M6_hex_10AF_5.2 nut_m=",nut_m," nut_corner=",(nut_af-2*DRAW_CLR)/sqrt(3),
  " screw=M6x25_thumb screw_d=",screw_d," screw_l=",screw_l," head_d=",head_d," head_t=",head_t,
  " screw_stroke=",stroke_j," tip_open_x=",x_tip0,
  " head_proud_closed=",t+screw_l-x_ao," tip_gap_closed=",DRAW_CLR,
  " fit_verified=0 mesh_gate_run=0 coupon_delta=[0,-0.2,0.2]"));
}
board_grab(EMIT=true, FACETS=$fn);
