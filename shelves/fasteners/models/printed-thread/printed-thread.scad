eps = 0.01; // mm: every cut overshoots; every union overlaps.
// F1-01 F1-02 F1-03 F1-04 F1-05 F1-06 F1-07 printed-thread: a printed screw or plug in a printed nut or housing (2026-09-25).
// PROFILE metric|trapezoid|acme|round|buttress is the thread form, STARTS the lead, INTERRUPTED the quarter-turn breech cut.
// The rods ARE BOSL2 (BSD-2 threading.scad): threaded_rod (ISO 68-1 form, M16x2), trapezoidal_threaded_rod (ISO 2901 Tr16x4, 30 deg),
//   acme_threaded_rod (ASME B1.5 5/8-8, 29 deg), buttress_threaded_rod (BOSL2's square-flank/45 deg form, 0.75P deep: the printable
//   cousin of DIN 513's 3/30, NOT the DIN profile), generic_threaded_rod with a DIN 405 round profile (30 deg, 0.5P, r 0.23851P; Rd16 x 1/8 in from memory).
// The nut/housing is generic_threaded_nut with the SAME profile OFFSET CLR normal to every edge (both flanks, crest, root): a
//   clearance per flank. BOSL2's own $slop is radial only, and a radial gap reaches a flank as gap*sin(flank angle) - a quarter
//   of it on a 15 deg trapezoid flank. The profile numbers are copied from BOSL2's four modules; the gate checks the copy.
// Load: tension +Z on the head, through the flanks into the nut. Buttress carries it on the square flank, so its housing prints
//   upside down (-z) and its plug tip-down under a 43 deg shoulder cone into a matching countersink (the print screen caught the
//   head hanging 4.9 mm). Tool: 8 mm hex key (ISO 2936, bought, drawn DRAW_CLR under) in the head's socket, +Z; first: nothing.
// POSE 0..1: the screw turns IN by TURNS turns (rot 360*TURNS*(1-POSE) CCW seen from above, lift lead*TURNS*(1-POSE)), seated at
//   1 with the head on the face. INTERRUPTED: POSE 0 = dropped through the gaps, +90 deg and lead/4 up. Past TURNS the page continues
//   the same helix and lifts out on its own: that stretch is the page probe's, not this gate's.
// Thread phase, MEASURED (12-step scan of the seated intersection): BOSL2 anchors a thread to the rod's END, not its centre, and
//   rolls the internal profile half a pitch; phase_fix turns the screw to put crest in groove (metric 180 deg, Tr 0, buttress 135).
// Nozzle 0.4: hex nut wall 3.85 mm = 9 lines, housing 6.85 = 17. Coupon, +z: three thin nuts at CLR-0.05/CLR/CLR+0.05 (dots 1/2/3)
//   and a 10 mm stub of the screw on a disc, on one bar. No fit verified; the coupon decides.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
PROFILE = "metric";   // metric | trapezoid | acme | round | buttress
STARTS = 1;           // thread starts; lead = STARTS * pitch
INTERRUPTED = false;  // quarter-turn breech: thread kept in two SECTOR_DEG sectors on plug and housing, the gaps bored clear
CLR = 0.15;           // mm clearance normal to every thread edge, nut over screw: a third of a 0.4 line per flank
D = undef;            // mm major diameter; undef = 16 (15.875 for acme, 5/8 in)
PITCH = undef;        // mm; undef = the profile's standard pitch at this size (pitch_of)
TURNS = undef;        // turns the POSE covers; undef = as many half turns as leave 1.5 pitches engaged at POSE 0
H = undef;            // mm nut or housing height; undef = 12 hex nut, 14 square housing
SHAPE = undef;        // "hex" nut | "square" housing; undef = square for buttress, STARTS>1 or INTERRUPTED, else hex
NUTWIDTH = undef;     // mm across flats; undef = 24 hex, 30 square
HEAD_D = 19.6;        // mm head; its 1.8 mm bearing ring is under the 2 mm ledge a standing print can carry
HEAD_T = 8;           // mm head thickness
SOCKET_AF = 8;        // mm hex socket across flats, ISO 2936 8 mm key
SOCKET_DEPTH = 6;     // mm
SECTOR_DEG = 84;      // interrupted: threaded arc of each of two sectors; the gaps are 180 - SECTOR_DEG, 6 deg clear a side
KEY_ARM = 30;         // mm of the key's short arm above the head; 45 mm of the long arm is drawn and it continues
TIP = 2;              // mm the thread runs past the nut's far face when seated
PHASE = 0;            // deg added to the computed phase_fix: the scan knob that measured it; leave 0
PART = "all";        // screw | nut | key | coupon | all | none
POSE = 0;             // 0..1
COUPON = false;       // coupon-only manifest and geometry; PART="coupon" also works
DRAW_CLR = 0.05;      // mm: bought envelopes drawn this far under nominal; printed parts stay nominal
$fn = 96;
function pitch_of(pr) = pr=="metric" ? 2 : pr=="trapezoid" ? 4 : pr=="acme" ? 3.175 : pr=="round" ? 3.175 : 4;
function depth_of(pr) = pr=="metric" ? cos(30)*5/8 : pr=="buttress" ? 0.75 : 0.5;         // pitches, crest to root flat
function flank_of(pr) = pr=="metric" ? 30 : pr=="trapezoid" ? 15 : pr=="acme" ? 14.5 : pr=="round" ? 15 : 45;   // deg from the radial plane
function standard_of(pr) = pr=="metric" ? "ISO_68-1/261_M16x2" : pr=="trapezoid" ? "ISO_2901/2902_Tr16x4" : pr=="acme" ? "ASME_B1.5_5/8-8"
  : pr=="round" ? "DIN_405_Rd16x1/8in_(memory)" : "BOSL2_buttress_45/0_(DIN_513_analogue)";
// Profiles in BOSL2's form: x in [-1/2,1/2] pitches, y <= 0 pitches, crest at 0, the root written out to the ends.
function sym_profile(depth, half) = let(pd=0.5*depth*tan(half), z1=1/4-pd, z2=1/4+pd)      // BOSL2 trapezoidal_threaded_rod
  [[-1/2,-depth],[-z2,-depth],[-z1,0],[z1,0],[z2,-depth],[1/2,-depth]];
function metric_profile() = let(d=cos(30)*5/8, c=1/8)                                         // BOSL2 threaded_rod
  [[-1/2,-d],[-d/sqrt(3)-c/2,-d],[-c/2,0],[c/2,0],[d/sqrt(3)+c/2,-d],[1/2,-d]];
function buttress_profile() = [[-1/2,-0.77],[-7/16,-0.75],[5/16,0],[7/16,0],[7/16,-0.75],[1/2,-0.77]];   // BOSL2 buttress_threaded_rod
function round_profile() = let(r=0.23851, cc=[0,-r], cr=[0.5,-0.5+r],                          // DIN 405: 30 deg, 0.5P, r=0.23851P
  crest=[for(a=[165:-15:15]) cc+r*[cos(a),sin(a)]], rootR=[for(a=[195:15:270]) cr+r*[cos(a),sin(a)]])
  concat([for(p=reverse(rootR)) [-p.x,p.y]], crest, rootR);
function profile_of(pr) = pr=="metric" ? metric_profile() : pr=="trapezoid" ? sym_profile(0.5,15) : pr=="acme" ? sym_profile(0.5,14.5)
  : pr=="round" ? round_profile() : buttress_profile();
// The nut profile: every edge of the rod profile pushed out k pitches along its normal (crest up, flanks out, root up), the
// corners mitred, the ends held at x = +-1/2; then dropped k so the crest is back at 0 and the nut's id carries the 2*CLR.
function _oline(a,b,k) = let(d=unit(b-a)) [a+k*[-d.y,d.x], d];
function _lx(L1,L2) = let(p=L1[0],d=L1[1],q=L2[0],e=L2[1],den=d.x*e.y-d.y*e.x) abs(den)<1e-12 ? p : p+d*((q.x-p.x)*e.y-(q.y-p.y)*e.x)/den;
function offset_profile(pr,k) = let(n=len(pr), L=[for(i=[0:n-2]) _oline(pr[i],pr[i+1],k)])
  [for(i=[0:n-1]) let(v = i==0 ? _lx(L[0],[[-1/2,0],[0,1]]) : i==n-1 ? _lx(L[n-2],[[1/2,0],[0,1]]) : _lx(L[i-1],L[i])) [v.x, v.y-k]];
function spec(pr, st, intr, d, p, h, sh, nw) = let(
  dd = is_undef(d) ? (pr=="acme" ? 15.875 : 16) : d, pp = is_undef(p) ? pitch_of(pr) : p,
  shape = is_undef(sh) ? ((pr=="buttress" || st>1 || intr) ? "square" : "hex") : sh,
  hh = is_undef(h) ? (shape=="hex" ? 12 : 14) : h, ww = is_undef(nw) ? (shape=="hex" ? 24 : 30) : nw)
  assert(pr=="metric" || pr=="trapezoid" || pr=="acme" || pr=="round" || pr=="buttress", "PROFILE is metric, trapezoid, acme, round or buttress")
  [dd, pp, shape, hh, ww];
module printed_thread(PROFILE=PROFILE, STARTS=STARTS, INTERRUPTED=INTERRUPTED, CLR=CLR, D=D, PITCH=PITCH, TURNS=TURNS, H=H, SHAPE=SHAPE,
  NUTWIDTH=NUTWIDTH, PART=PART, POSE=POSE, COUPON=COUPON, DRAW_CLR=DRAW_CLR, EMIT=false, FACETS=96) {
 $fn = FACETS; $slop = 0;
 S = spec(PROFILE, STARTS, INTERRUPTED, D, PITCH, H, SHAPE, NUTWIDTH); d = S[0]; p = S[1]; shape = S[2]; h = S[3]; nw = S[4];
 assert(POSE>=0 && POSE<=1 && CLR>=0.05 && CLR<=0.4 && STARTS>=1 && SECTOR_DEG>30 && SECTOR_DEG<150);
 lead = STARTS*p; depth = depth_of(PROFILE)*p; flank = flank_of(PROFILE);
 prof = profile_of(PROFILE); k = CLR/p; profn = offset_profile(prof, k);
 assert(profn[1].x > -1/2 + 0.02 && profn[len(profn)-2].x < 1/2 - 0.02, "CLR too large: the nut groove eats the root land");
 r_maj = d/2; r_min = r_maj - depth; r_core = r_min - CLR;
 L = h + TIP; L1 = L + 1;                                   // thread length; 1 mm of it buried in the head
 chamf = (r_maj+CLR)/6 + r_min/6;                           // BOSL2's nut mouth chamfer plus the tip bevel: no full tooth in there
 turns = is_undef(TURNS) ? max(0.5, floor(2*(L-chamf-p)/lead)/2) : TURNS;   // a full pitch stays engaged past both chamfers at POSE 0
 coupon = COUPON || PART=="coupon";
 // BOSL2 puts a thread's x=0 column at the rod's BOTTOM END (turns1 = len1/pitch - 1, fractional), the nut mask is h + 0.01 long,
 // and rolls the internal profile so its crest centre lands at x = -1/2: mask crest = nut bottom - 0.005 + p/2 whatever the
 // profile; rod crest = its tip + crest_x*p (crest_x = 0 symmetric, 3/8 buttress). Scan-confirmed: metric 180 deg, Tr 0, buttress 135.
 crest_x = let(m=[for(q=prof) if(abs(q.y-max([for(q2=prof) q2.y]))<1e-9) q.x]) len(m)==1 ? m[0] : (m[0]+m[1])/2;
 dz = posmod(p/2 - 0.005 + TIP - crest_x*p, p);             // mm the screw's crest must rise to sit in the groove
 phase_fix = -360*dz/lead + PHASE;                          // +rot moves a right-hand helix down by lead*rot/360, so this lifts it dz
 rot = (INTERRUPTED ? 90 : 360*turns)*(1-POSE); lift = (INTERRUPTED ? lead/4 : lead*turns)*(1-POSE);
 gap_deg = 180-SECTOR_DEG; wall = nw/2 - (r_maj+CLR); ring = (HEAD_D-d)/2;
 // The buttress plug prints tip-down (its square flank must face up), so its head underside would hang 4.9 mm over the thread
 // root; a shoulder cone from the root to the crest under the head (43 deg from vertical) carries it, and the housing mouth gets
 // a matching countersink 0.22 mm wider (0.16 normal). The other screws print head-down and need neither.
 shoulder = PROFILE=="buttress"; cone_h = depth + 0.2; slope = depth/cone_h; sink = 0.22;
 engaged0 = L - (INTERRUPTED ? lead/4 : lead*turns);       // mm of thread inside the nut at POSE 0
 turns_out = (L+0.5)/lead;                                  // turns from seated until the tip clears the face: the page's job past `turns`
 module rod_of(len, anch=TOP) {
  if(PROFILE=="metric") threaded_rod(d=d, l=len, pitch=p, starts=STARTS, bevel1=true, anchor=anch);
  else if(PROFILE=="trapezoid") trapezoidal_threaded_rod(d=d, l=len, pitch=p, thread_angle=30, starts=STARTS, bevel1=true, anchor=anch);
  else if(PROFILE=="acme") acme_threaded_rod(d=d, l=len, pitch=p, starts=STARTS, bevel1=true, anchor=anch);
  else if(PROFILE=="buttress") buttress_threaded_rod(d=d, l=len, pitch=p, starts=STARTS, bevel1=true, anchor=anch);
  else generic_threaded_rod(d=d, l=len, pitch=p, profile=prof, starts=STARTS, bevel1=true, anchor=anch);
 }
 module sector(a_c, span, r_in, r_out, z0, z1) { translate([0,0,z0]) linear_extrude(height=z1-z0)   // an annular sector: no apex on the axis
  polygon(concat([for(a=[a_c-span/2:2:a_c+span/2]) r_out*[cos(a),sin(a)]], [for(a=[a_c+span/2:-2:a_c-span/2]) r_in*[cos(a),sin(a)]])); }
 module hexp(af, hh) { cylinder(d=af/cos(30), h=hh, $fn=6); }
 // A cut housing gets no mouth chamfer: BOSL2's countersink cone (r+CLR to r+CLR+r/6 at the face) crossing the gap bore left
 // non-manifold edges, and a breech plug drops in through the gaps anyway. The gaps are bored CLR+0.05 over the plug crest:
 // the groove bottom sits at exactly CLR, and a bore ON it was not watertight either.
 module nut_of(hh, c, cut=INTERRUPTED, w=nw, csink=shoulder) { difference() {
  generic_threaded_nut(nutwidth=w, id=d+2*c, h=hh, pitch=p, profile=offset_profile(prof, c/p), starts=STARTS, shape=shape, ibevel=!cut, anchor=BOT);
  if(cut) for(a=[135,315]) sector(a, gap_deg, r_min/2, r_maj+c+0.05, -1, hh+1);
  if(csink) translate([0,0,hh-cone_h]) cylinder(h=cone_h+0.5, r1=r_min+sink, r2=r_min+sink+slope*(cone_h+0.5));
 } }
 module screw_home() { difference() {   // the rod is cut first and the head unioned after, so no tool face lies on the head's underside
  union() { cylinder(d=HEAD_D, h=HEAD_T); if(shoulder) translate([0,0,-cone_h]) cylinder(h=cone_h+eps, r1=r_min, r2=r_maj+slope*eps);
   difference() { translate([0,0,1]) rotate([0,0,phase_fix]) rod_of(L1);
   if(INTERRUPTED) for(a=[135,315]) sector(a, gap_deg, r_core, r_maj+2, -L1, 1+eps); } }   // the plug's gaps: thread turned down to r_core
  translate([0,0,HEAD_T-SOCKET_DEPTH]) hexp(SOCKET_AF, SOCKET_DEPTH+eps);
 } }
 module key_home() { af = SOCKET_AF-2*DRAW_CLR; z0 = HEAD_T-SOCKET_DEPTH+DRAW_CLR; z1 = HEAD_T+KEY_ARM;
  union() { translate([0,0,z0]) hexp(af, z1-z0); translate([0,0,z1-af/2]) rotate([0,90,0]) hexp(af, 45); } }
 module placed() { translate([0,0,h+lift]) rotate([0,0,rot]) children(); }
 // Coupon: three nuts a pitch plus the two chamfers tall, on a 3 mm wall (not the full nut, to keep it under 20 min), a bar
 // along their front flats, dots on the bar OUTSIDE the flats (under a nut they were sealed voids), and a stub of the screw on a disc.
 // Buttress: the coupon NUTS are built with the profile mirrored in z, so on the plate their square flanks face up exactly as the
 // real housing's do printed upside down; the stub keeps the plug's own profile (square up on the plate, as the plug prints
 // tip-down). Flip a printed nut over and the stub screws in. One plate cannot hold a mating buttress pair both square-up otherwise.
 hc = p + 3.5; nwc = 2*(r_maj+CLR) + 6;
 prof_c = shoulder ? [for(i=[len(prof)-1:-1:0]) [-prof[i].x, prof[i].y]] : prof;
 module coupon_part() { px = nwc+4; deltas = [-0.05,0,0.05]; xs = 2*px+2; y_in = -nwc/2+1.5; y_out = -nwc/2-3.6; x0 = -px-nwc/2;
  difference() {   // the bar runs from y_out to y_in: past the hex's corner (its vertex is on -y, at nwc/sqrt(3)) and into the disc
   union() {
    for(i=[0:2]) translate([(i-1)*px,0,0])
     generic_threaded_nut(nutwidth=nwc, id=d+2*(CLR+deltas[i]), h=hc, pitch=p, profile=offset_profile(prof_c, (CLR+deltas[i])/p), starts=STARTS, shape=shape, ibevel=true, anchor=BOT);
    translate([xs,0,0]) { cylinder(d=22, h=3); translate([0,0,3-eps+10]) rotate([0,0,phase_fix]) rod_of(10); }
    translate([x0, y_out, 0]) cube([xs-x0, y_in-y_out, 2]);
   }
   for(i=[0:2]) for(j=[0:i]) translate([(i-1)*px+(j-i/2)*2.5, -nwc/2-2.6, 1.6]) cylinder(d=1, h=1);
  } }
 if(coupon && (PART=="coupon" || PART=="all")) coupon_part();
 if(!coupon) {
  if(PART=="screw" || PART=="all") placed() screw_home();
  if(PART=="nut" || PART=="all") nut_of(h, CLR);
  if(PART=="key" || PART=="all") placed() key_home();
 }
 if(EMIT) echo("MANIFEST", coupon ?
  str("{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":",CLR,"}") :
  str("{\"parts\":[\"screw\",\"nut\",\"key\"],\"bear\":[[\"screw\",\"nut\"],[\"screw\",\"key\"]],\"moves\":[\"screw\",\"key\"],\"stays\":[\"nut\"],",
   "\"print\":{\"screw\":\"", PROFILE=="buttress" ? "+z" : "-z", "\",\"nut\":\"", PROFILE=="buttress" ? "-z" : "+z", "\"},",
   "\"bought\":[\"key\"],\"clr\":",CLR,"}"));
 if(EMIT) echo("DERIVED", str("profile=",PROFILE," standard=",standard_of(PROFILE)," d=",d," pitch=",p," starts=",STARTS," lead=",lead,
  " depth=",depth," flank_deg=",flank," clr=",CLR," interrupted=",INTERRUPTED?1:0," shape=",shape," h=",h," nutwidth=",nw," wall=",wall,
  " wall_lines=",wall/0.4," r_maj=",r_maj," r_min=",r_min," r_core=",r_core," head_d=",HEAD_D," head_t=",HEAD_T," ring=",ring,
  " socket_af=",SOCKET_AF," socket_depth=",SOCKET_DEPTH," key_af=",SOCKET_AF," key_arm=",KEY_ARM," key_long=",45,
  " thread_len=",L," tip=",TIP," turns=",turns," stroke=",lead*turns," engaged0=",engaged0," turns_out=",turns_out,
  " rot_now=",rot," lift_now=",lift," phase_fix=",phase_fix," phase_dz=",dz," sector_deg=",SECTOR_DEG," gap_deg=",gap_deg," gap_bore_r=",r_maj+CLR+0.05,
  " print_screw=",PROFILE=="buttress"?"+z":"-z"," print_nut=",PROFILE=="buttress"?"-z":"+z"," shoulder=",shoulder?1:0," cone_h=",cone_h,
  " sink=",sink," coupon_h=",hc," coupon_width=",nwc,
  " coupon_delta=[-0.05,0,0.05] fit_verified=0"));
}
printed_thread(EMIT=true, FACETS=$fn);
