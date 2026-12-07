eps = 0.01; // mm: every cut overshoots; every union overlaps.
// G3-01 G3-07 hose-port: a tapered friction port for a shop-vac hose cuff or a round duct. Flange -> tube -> taper -> the bought cuff.
// MODE socket: the port is FEMALE, the hose's MALE end (its OD) pushes IN. MODE spigot: the port is MALE, the hose's FEMALE end (its ID) pushes OVER.
// water-scrubber finding 17 (Jacob's calipers, 2026-09-05): two hoses = 2 male ends 58 OD + 2 female ends 62 ID; the vac takes a male,
// so a box with two ports wants one of each. Load path: cuff wall -> wedge line at the taper -> tube -> flange -> four screws.
// Taper TAPER_DEG per side; the nominal cuff wedges at mid-depth by construction, so any cuff within +/- (DEEP/2)*tan(TAPER_DEG)
// radial of nominal wedges somewhere in the socket (wedge_min_d .. wedge_max_d in DERIVED).
// PRESET shopvac: MEASURED 58 / 62. duct-3in, duct-4in: ASSUMED nominal inch = OD = ID (water-scrubber assumed 3 and 4 in duct and
// threw them out; not measurements) - tape the duct and pass OD= or ID=. CUFF_WALL is an assumed envelope, never printed.
// POSE 0..1: the cuff sits ENTER mm past the mouth, then is pushed to the nominal wedge. Honestly RIGID: a hose cuff is a stiff
// moulding and the taper does the accommodating, so no keyframes. The gate's rest contact (POSE 0) is the mouth clearance;
// the wedge contact is the page's works.touch at s=1, where the drawn cuff sits DRAW_CLR off the taper.
// Print +z, flange on the bed: the taper is the only overhang (1.5 deg). Plain cylinder() throughout so the cone and the cuff
// share facet phase; no BOSL2 needed. Coupon (COUPON=true / PART="coupon"): three 12 mm rings (socket) or stubs (spigot) around
// the wedge diameter, dots 1/2/3 = nominal / -0.2 / +0.2 on diameter, 1.6 mm walls, joined by 1.6 mm bars - the cuff is pushed
// into each and where it stops says how far the print is from nominal. ~15 min for shopvac, ~25 min for duct-4in.
// No fit, STL or Gate 7 results claimed here; the remote gates decide.
PRESET = "shopvac"; // shopvac | duct-3in | duct-4in
MODE = "socket"; // socket (female port, hose male end OD) | spigot (male port, hose female end ID)
OD = undef; // mm: override, the hose's MALE end outside diameter (socket mode)
ID = undef; // mm: override, the hose's FEMALE end inside diameter (spigot mode)
DEEP = 40; // mm: taper length = full engagement
TAPER_DEG = 1.5; // degrees per side
WALL = 2.4; // mm at the thinnest section (6 lines at 0.4)
FLANGE_T = 4; // mm flange thickness
FLANGE_MARGIN = 12; // mm radial past the body, carries the screw holes
HOLE_D = 4.4; // mm, #8 wood screw clearance (research: 11/64 in, single source)
CUFF_WALL = 3; // mm ASSUMED wall of the bought cuff; envelope only
CUFF_L = 45; // mm of cuff drawn
ENTER = 3; // mm past the mouth at POSE 0
PART = "all"; // port | cuff | coupon | all | none
POSE = 0; // 0..1, the cuff pushed from the mouth to the wedge
COUPON = false; // coupon-only manifest and geometry
DRAW_CLR = 0.05; // mm radial shrink on the bought envelope's seating face, never printed geometry
$fn = 96;
// name, male-end OD, female-end ID, assumed flag
function port_presets() = [
 ["shopvac", 58, 62, 0], // MEASURED 2026-09-05, water-scrubber finding 17
 ["duct-3in", 76.2, 76.2, 1], // ASSUMED: nominal = OD = ID; measure
 ["duct-4in", 101.6, 101.6, 1] // ASSUMED: nominal = OD = ID; measure
];
function port_preset(name) = let(rows=[for(p=port_presets()) if(p[0]==name) p])
 assert(len(rows)==1,str("Unknown PRESET: ",name)) rows[0];
// Public data API. [nominal, mode, lead(radial), r_wide, r_narrow, body_d, bore_d, flange_d, pcd, z_mouth, travel, assumed, od, id]
// r_wide is the mouth (socket) or the root (spigot); r_narrow the socket bottom or the spigot tip.
function port_spec(preset="shopvac",mode="socket",od=undef,id=undef,deep=40,taper=1.5,wall=2.4,
 flange_t=4,margin=12,cuff_wall=3,enter=3) =
 let(p=port_preset(preset),o=is_undef(od)?p[1]:od,i=is_undef(id)?p[2]:id,
  nom=mode=="socket"?o:i,t=tan(taper),lead=deep/2*t,rw=nom/2+lead,rn=nom/2-lead,
  body=mode=="socket"?2*(rw+wall):2*rw,
  bore=mode=="socket"?2*rn-6:2*rn-2*wall)
 assert(mode=="socket" || mode=="spigot","MODE is socket or spigot")
 assert(nom>0 && deep>0 && taper>0 && wall>=0.8 && bore>0 && enter<deep/2)
 [nom,mode,lead,rw,rn,body,bore,body+2*margin,body+margin,flange_t+deep,deep/2-enter,p[3],o,i];
module hose_port(PRESET=PRESET,MODE=MODE,OD=OD,ID=ID,DEEP=DEEP,TAPER_DEG=TAPER_DEG,WALL=WALL,FLANGE_T=FLANGE_T,
 FLANGE_MARGIN=FLANGE_MARGIN,HOLE_D=HOLE_D,CUFF_WALL=CUFF_WALL,CUFF_L=CUFF_L,ENTER=ENTER,PART=PART,POSE=POSE,
 COUPON=COUPON,DRAW_CLR=DRAW_CLR,EMIT=false,FACETS=96) {
 $fn=FACETS;
 d=port_spec(PRESET,MODE,OD,ID,DEEP,TAPER_DEG,WALL,FLANGE_T,FLANGE_MARGIN,CUFF_WALL,ENTER);
 nom=d[0]; sock=d[1]=="socket"; lead=d[2]; rw=d[3]; rn=d[4]; body=d[5]; bore=d[6]; fl=d[7]; pcd=d[8];
 zm=d[9]; travel=d[10]; t=tan(TAPER_DEG); coupon=COUPON || PART=="coupon";
 assert(POSE>=0 && POSE<=1);
 z_lead=zm-(ENTER+POSE*travel); // the cuff's leading edge
 module holes() { for(a=[45:90:359]) rotate([0,0,a]) translate([pcd/2,0,-eps]) cylinder(h=FLANGE_T+2*eps,d=HOLE_D); }
 module port() {
  difference() {
   union() {
    cylinder(h=FLANGE_T,d=fl);
    if(sock) cylinder(h=FLANGE_T+DEEP,d=body);
    else translate([0,0,FLANGE_T-eps]) cylinder(h=DEEP+eps,r1=rw,r2=rn);
   }
   if(sock) translate([0,0,FLANGE_T]) cylinder(h=DEEP+eps,r1=rn,r2=rw); // the taper: narrow at the shoulder, wide at the mouth
   translate([0,0,-eps]) cylinder(h=FLANGE_T+DEEP+2*eps,d=bore); // through
   holes();
  }
 }
 module cuff() { // the bought envelope: a plain tube, DRAW_CLR under nominal on the face that seats
  translate([0,0,z_lead]) difference() {
   cylinder(h=CUFF_L,d=sock?nom-2*DRAW_CLR:nom+2*CUFF_WALL);
   translate([0,0,-eps]) cylinder(h=CUFF_L+2*eps,d=sock?nom-2*CUFF_WALL:nom+2*DRAW_CLR);
  }
 }
 CH=12; CW=1.6; BAR=1.6; // coupon ring height, wall, bar height
 ro=nom/2+CH/2*t+0.1+(sock?CW:0); // largest outer radius of a coupon ring / stub
 pitch=sock?2*ro+4:ro+nom/2+CUFF_WALL+4; // stubs leave room for the female cuff around a neighbour
 R=pitch/sqrt(3);
 redge=sock?ro:nom/2+CH/2*t+0.1; // ring outer / stub root radius at the bed, where the bars land
 module coupon_part() {
  difference() {
   union() {
    for(i=[0:2]) rotate([0,0,90+i*120]) translate([R,0,0]) {
     del=[0,-0.2,0.2][i]/2;
     if(sock) cylinder(h=CH,r=ro);
     else cylinder(h=CH,r1=nom/2+CH/2*t+del,r2=nom/2-CH/2*t+del);
    }
    for(i=[0:2]) rotate([0,0,90+i*120+60]) translate([R/2,0,0]) rotate([0,0,90]) // a bar across each gap, 1.5 mm into each wall
     translate([-(pitch-2*redge)/2-1.5,-2,0]) cube([pitch-2*redge+3,4,BAR]);
    for(i=[0:2]) rotate([0,0,90+i*120]) translate([R+redge-1.5,-3,0]) cube([7.5,6,BAR]); // a tab outboard of each ring for its dots
   }
   for(i=[0:2]) rotate([0,0,90+i*120]) translate([R,0,0]) {
    del=[0,-0.2,0.2][i]/2;
    if(sock) translate([0,0,-eps]) cylinder(h=CH+2*eps,r1=nom/2-CH/2*t+del,r2=nom/2+CH/2*t+del);
    else translate([0,0,-eps]) cylinder(h=CH+2*eps,d=nom-CH*t-0.2-2*CW);
    for(j=[0:i]) translate([redge+3.5,(j-i/2)*1.8,BAR-0.35]) cylinder(d=1,h=0.35+eps);
   }
  }
 }
 if(coupon && (PART=="coupon" || PART=="all")) coupon_part();
 if(!coupon) {
  if(PART=="port" || PART=="all") port();
  if(PART=="cuff" || PART=="all") cuff();
 }
 cuff_vol=sock?PI*(pow(nom/2-DRAW_CLR,2)-pow(nom/2-CUFF_WALL,2))*CUFF_L:PI*(pow(nom/2+CUFF_WALL,2)-pow(nom/2+DRAW_CLR,2))*CUFF_L;
 if(EMIT) echo("MANIFEST",coupon ?
  str("{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":",round(lead*1000)/1000,"}") :
  str("{\"parts\":[\"port\",\"cuff\"],\"bear\":[[\"port\",\"cuff\"]],\"moves\":[\"cuff\"],\"stays\":[\"port\"],",
  "\"print\":{\"port\":\"+z\"},\"bought\":[\"cuff\"],\"analytic\":{\"cuff\":",round(cuff_vol*10)/10,"},\"clr\":",round(lead*1000)/1000,"}"));
 if(EMIT) echo(str("PRESETS=",[for(p=port_presets()) p[0]]));
 if(EMIT) echo("DERIVED",str("preset=",PRESET," mode=",d[1]," nominal_d=",nom," od=",d[12]," id=",d[13]," assumed=",d[11],
  " taper_deg=",TAPER_DEG," deep=",DEEP," lead_radial=",round(lead*1000)/1000," wide_d=",round(2*rw*100)/100," narrow_d=",round(2*rn*100)/100,
  " wedge_min_d=",round(2*rn*100)/100," wedge_max_d=",round(2*rw*100)/100," wedge_depth=",DEEP/2," enter=",ENTER," travel=",travel,
  " mouth_clearance=",round((lead+DRAW_CLR-ENTER*t)*1000)/1000," body_d=",round(body*100)/100," bore_d=",round(bore*100)/100,
  " flange_d=",round(fl*100)/100," pcd=",round(pcd*100)/100," hole_d=",HOLE_D," wall=",WALL," flange_t=",FLANGE_T," height=",zm,
  " cuff_wall_assumed=",CUFF_WALL," cuff_l=",CUFF_L," coupon_ring_h=",CH," coupon_span=",round((2*R+2*ro)*10)/10," mesh_gate_run=0"));
}
hose_port(EMIT=true,FACETS=$fn);
