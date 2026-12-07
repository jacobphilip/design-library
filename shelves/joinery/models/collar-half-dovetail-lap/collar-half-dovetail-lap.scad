// A6-12 Collar half-dovetail lap; left end, mm. No library; polygon/cylinder primitives.
// Load: collar tension +x hooks on the upper flared pocket wall; compression bears on
// the pitch-cut shoulder; the peg resists lift-off along -y, not axial collar tension.
// MEASURED: nothing. Proportions from web/model.js; 9:12 pitch, 10-degree flare.
// Chosen departures: CLR at floor and shoulder too; round drilled peg/bore in place of
// the display's square peg. All clearances absolute, UNVERIFIED; not a roof strength test.
// CNC: one face setup per member, rafter from -y, collar from +y; drill through bores.
// BIT_D=3.175 chosen because 6.35 mm corner relief consumes too much coupon hook face.
// Internal stopped-pocket corners relieved into the cut-away; outside corners square.
// Assembly: lower collar +y into pocket, then insert peg +y; POSE reverses this order.
// PETG: rafter back face down (build -y), collar flush face down (+y), peg end down (+y).
// Bores are vertical; collar arm grows directly on its full-thickness front outline.
// Watch elephant foot, the flare neck and slender upright peg; fit and loads untested.
STOCK = 20;        // mm section scale; -D STOCK=88.9 for a 4x4 reference
RISE = 9;          // units rise per 12 units horizontal run
FLARE = 10;        // degrees, top edge only
LAP = 0.5;         // fraction of rafter depth occupied by lap in elevation
CLR = 0.20;        // mm per face, UNVERIFIED, never scales
BIT_D = 3.175;     // mm real router bit, never scales
DOGBONE = true;    // boolean; false for square hand-cut pocket
PART = "all";      // rafter | collar | peg | all | none
POSE = 0;          // fraction: 0 assembled; 0..0.5 peg out; 0.5..1 collar lifted
$fn = 48;          // facets per circle

function chdl_unit(v) = v/norm(v);
function chdl_hit(o,v,k,sn,cs) = o + v*((k-(-sn*o[0]+cs*o[1]))/(-sn*v[0]+cs*v[1]));

module collar_half_dovetail_lap(stock=STOCK, rise=RISE, flare=FLARE, lap=LAP,
        clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn=FACETS;
    eps=0.01;
    th=atan2(rise,12); sn=sin(th); cs=cos(th); tn=rise/12;
    d=1.667*stock; w=stock; h=stock; t=stock/2; L=3*stock;
    q=lap*d; p=0.2*stock; proud=0.2*stock; xp=-q/(2*sn);
    W=function(u,k) [u*cs-k*sn,u*sn+k*cs];
    U=function(v) v[0]*cs+v[1]*sn;
    fd=[-cos(flare),sin(flare)]; nf=[sin(flare),cos(flare)];
    T=[h/(2*tn),h/2]; B=[-h/(2*tn),-h/2];
    E1=[(-cs*h/2-q)/sn,-h/2]; E2=chdl_hit(T,fd,q,sn,cs);
    To=T+clr*nf;
    Tc=chdl_hit(To,fd,0,sn,cs); E2c=chdl_hit(To,fd,q+clr,sn,cs);
    Bc=[(-h/2-clr)/tn,-h/2-clr];
    E1c=[(cs*(-h/2-clr)-q-clr)/sn,-h/2-clr];
    lo=min(U(Bc),U(E1c))-stock; hi=U(Tc)+stock;
    band=[W(lo,0),W(hi,0),W(hi,d),W(lo,d)];
    // Tc lies on the band face; carry the cut 0.05 past it so no pocket edge sits in that face.
    // Bc is collinear with the floor line, so the floor runs straight from E1c out to x=L.
    Tco=Tc+chdl_unit(Tc-E2c)*0.05;
    pocket=[E1c,E2c,Tco,[L,Tco[1]],[L,Bc[1]]];
    front=[B,E1,E2,T,[L,h/2],[L,-h/2]];
    back=[B+[clr/sn,0],[L,-h/2],[L,h/2],T+[clr/sn,0]];
    lift=w+0.6*stock; pull=w+2*proud+lift+0.5*stock;
    peg_out=pull*min(1,2*POSE); collar_out=lift*max(0,2*POSE-1);
    assert(POSE>=0 && POSE<=1);
    assert(clr>0 && bit_d>0 && stock>=20);
    assert(q+clr<d && t+clr<w && E2[1]-h/2>2, "Insufficient hook or pocket wall");
    assert(q/2-(p/2+clr)*(sn+cs)>2, "Peg too close to lap boundary");
    assert(L>T[0]+clr/sn && bit_d<q/2, "Invalid collar length or bit size");

    // XZ sections extruded along y, with identical coordinates on shared faces.
    module section(points,y0,y1) translate([0,y1,0]) rotate([90,0,0])
        linear_extrude(y1-y0) polygon(points);
    module bore(y0,y1) translate([xp,y1,0]) rotate([90,0,0])
        cylinder(d=p+2*clr,h=y1-y0);
    module relief(prev,v,next,y0,y1) {
        // Bisector points into pocket, never into remaining wood. Circle passes corner by 0.05.
        center=v+chdl_unit(chdl_unit(prev-v)+chdl_unit(next-v))*(bit_d/2-0.05);
        translate([center[0],y1,center[1]]) rotate([90,0,0]) cylinder(d=bit_d,h=y1-y0);
    }
    module rafter() difference() {
        section(band,0,w);
        section(pocket,-eps,t+clr);
        if(dogbone) {
            relief(Bc,E1c,E2c,-eps,t+clr);
            relief(E1c,E2c,Tc,-eps,t+clr);
        }
        bore(-eps,w+eps);
    }
    module collar() difference() {
        union() {
            section(front,0,t);
            section(back,t-eps,w); // overlap, rather than an edge-only attachment
        }
        bore(-eps,w+eps);
    }
    module peg() translate([xp,w+proud,0]) rotate([90,0,0]) cylinder(d=p,h=w+2*proud);
    if(PART=="rafter" || PART=="all") rafter();
    if(PART=="collar" || PART=="all") translate([0,-collar_out,0]) collar();
    if(PART=="peg" || PART=="all") translate([0,-peg_out,0]) peg();
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"rafter\",\"collar\",\"peg\"],",
        "\"bear\":[[\"rafter\",\"collar\"],[\"peg\",\"rafter\"],[\"peg\",\"collar\"]],",
        "\"moves\":[\"peg\",\"collar\"],\"stays\":[\"rafter\",\"collar\",\"peg\"],",
        "\"motion_windows\":{\"peg_moves\":[0,0.5],\"peg_stays\":[[0.5,1]],",
        "\"collar_moves\":[0.5,1],\"collar_stays\":[[0,0.5]]},",
        "\"clr\":",clr,",\"print\":{\"rafter\":\"-y\",\"collar\":\"+y\",\"peg\":\"+y\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("stock=",stock," pitch=",rise,":12 hook=",E2[1]-h/2,
        " lap_thickness=",t," pocket_depth=",t+clr," roof_wall=",d-q-clr,
        " peg_d=",p," bore_d=",p+2*clr," peg_length=",w+2*proud,
        " floor_gap=",clr," shoulder_gap=",clr," peg_travel=",pull," collar_travel=",lift,
        " peg_clear_at=0.5 fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
collar_half_dovetail_lap(EMIT=true,FACETS=$fn);
