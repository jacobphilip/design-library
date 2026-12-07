// A6-08 Clasped-purlin seat: three-member bearing coupon, dimensions in mm.
// Load -z: purlin bottom onto collar level seat; downslope +x: principal plumb cheek.
// Collar ridge shoulder locates -x; splayed collar end bears against principal soffit.
// Source: web/model.js proportions and motion; INDEX.md A6-08. No library needed.
// MEASURED: nothing. Typical proportions assumed by the page, not a surveyed frame.
// Choice: default STOCK=16 matches page; full-size section is user-selected, not documented.
// CLR=0.20 per face UNVERIFIED, absolute at every scale. No peg or tenon is implied.
// CNC: one setup per piece, broad y side up; through profiles including splay and soffit.
// Choice: BIT_D=6.35 router relief, edge 0.05 past each concave corner; mating faces unchanged.
// PETG: all parts on their -y side, layers grow +y; no supports needed.
// Watch elephant foot on fits and the diminished principal section; coupon is not load-rated.
// POSE reverses assembly: first slide purlin +y, then lift principal +z; collar stays.
STOCK = 16; // mm purlin square; other member proportions follow it (full-size value not recorded)
RISE = 10; // rise per 12 units run, page default
CHEEK = 0.7; // fraction of purlin height covered by plumb cheek
CLR = 0.20; // mm per face, UNVERIFIED; never scaled
BIT_D = 6.35; // mm router diameter
DOGBONE = true; // boolean; false gives square hand-cut corners
PART = "all"; // collar | purlin | principal | all | none
POSE = 0; // fraction 0 assembled, 0.5 purlin withdrawn, 1 principal lifted

module clasped_purlin(stock=STOCK, rise=RISE, cheek=CHEEK, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s=stock; c=clr; th=atan(rise/12); sn=sin(th); cs=cos(th);
    hc=0.85*s; sh=0.38*s; plen=3.2*s; lu=1.6*s;
    zs=hc+c; zt=zs+s; ztop=zt+c; zface=zt-cheek*s;
    xsh=-c; xc=s+c;
    u=[xsh,ztop]; corner=[xc,ztop]; f=[xc,zface];
    s0=[u[0]-lu*cs,u[1]+lu*sn];
    dc=(s+2*c)*sn; rd=max(1.5*s,dc+4);
    t0=[s0[0]+rd*sn,s0[1]+rd*cs];
    ld=min(1.35*s,max(8,(zface-2)/sn));
    f2=[f[0]+ld*cs,f[1]-ld*sn];
    a=(t0[0]-f2[0])*sn+(t0[1]-f2[1])*cs;
    t2=[f2[0]+a*sn,f2[1]+a*cs];
    qh=(zface-hc-c*cs)/sn; q0=(zface-c*cs)/sn;
    xsplay=f[0]+qh*cs-c*sn; xbot=f[0]+q0*cs-c*sn;
    xl=xsh-1.35*s; zsh=hc+sh;
    collar_pts=[[xl,0],[xbot,0],[xsplay,hc],[xsh,hc],[xsh,zsh],[xl,zsh]];
    principal_pts=[s0,u,corner,f,f2,t2,t0];
    pull=(plen+s)*min(1,2*POSE);
    lift=(rd+s)*max(0,2*POSE-1);
    assert(s>=12 && rise>=6 && rise<=14 && cheek>=0.4 && cheek<=0.9);
    assert(c>0 && bit_d>0 && POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || PART=="collar" || PART=="purlin" || PART=="principal");
    // The two outlines are CCW. At concave corners the neighbour bisector points
    // into the cut-away, so the tool centre remains outside the retained material.
    module profile(points) difference() {
        polygon(points);
        if (dogbone) for (i=[0:len(points)-1]) let(
            p=points[i], prev=points[(i+len(points)-1)%len(points)],
            next=points[(i+1)%len(points)], vin=p-prev, vout=next-p,
            turn=vin[0]*vout[1]-vin[1]*vout[0],
            bis=(prev-p)/norm(prev-p)+(next-p)/norm(next-p))
            if (turn<0) translate(p+bis/norm(bis)*(bit_d/2-0.05))
                circle(d=bit_d,$fn=64);
    }
    module xz_profile(points) translate([0,s/2,0]) rotate([90,0,0])
        linear_extrude(height=s) profile(points);
    if (PART=="collar" || PART=="all") xz_profile(collar_pts);
    if (PART=="principal" || PART=="all") translate([0,0,lift]) xz_profile(principal_pts);
    if (PART=="purlin" || PART=="all") translate([0,-plen/2+pull,zs]) cube([s,plen,s]);
    if (EMIT) echo("MANIFEST",str("{\"parts\":[\"collar\",\"purlin\",\"principal\"],\"bear\":[[\"purlin\",\"collar\"],[\"purlin\",\"principal\"],[\"collar\",\"principal\"]],\"moves\":[\"purlin\",\"principal\"],\"stays\":[\"collar\"],\"clr\":",c,",\"print\":{\"collar\":\"+y\",\"purlin\":\"+y\",\"principal\":\"+y\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("fit_per_face=",c," purlin_square=",s," purlin_length=",plen,
        " pocket_width=",s+2*c," pocket_height=",s+2*c," cheek_engagement=",cheek*s,
        " principal_remaining=",rd-dc," shoulder_height=",sh," principal_foot=",a,
        " slide_travel=",plen+s," lift_travel=",rd+s," pull=",pull," lift=",lift,
        " splay_normal_gap=",c," fit_verified=0"));
    if (EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",s,"}"));
}
clasped_purlin(EMIT=true);
