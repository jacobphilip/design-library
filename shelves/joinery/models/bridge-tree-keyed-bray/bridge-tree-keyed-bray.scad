// A6-77 Bridge-tree keyed to the bray tree; four-part working fit coupon. Units mm.
// Source: this entry's web/model.js and INDEX.md; no library required (plain extruded profiles).
// Load -z: housing roof bears on bray top edge; tapered housing cheeks and keys take +/-x thrust.
// MEASURED: nothing. Source proportions retained; housing depth and taper are source estimates.
// Chosen: SCALE=2.5 mm/in coupon, absolute CLR gaps on fitted faces, adjustment limited to
// 80% of the source key's point overhang to keep both keys spanning the housing throughout.
// POSE sweeps the adjustment both ways, every pose assembled: 0 left key driven (bridge -x), 0.5 neutral,
// 1 right key driven and left drawn (bridge +x). One way is 0.125 mm at SCALE 2.5, under the gate's CLR.
// This is manual adjustment; friction/drive force and load capacity are UNVERIFIED.
// CNC: one setup per piece, bridge top down for underside housing; other parts profile-cut flat.
// Housing is a through trench exiting both y faces: no inside vertical corners, so DOGBONE draws nothing.
// PETG: bray on broad yz face (+x build); bridge upside down (-z), housing open upward;
// keys flat (+z). Translate each selected part onto bed; watch elephant foot and key friction.
SCALE = 2.5; // mm/in; source display scale; full-size timbers: SCALE=25.4
CLR = 0.20; // mm per fitted face, UNVERIFIED; never scales
BIT_D = 6.35; // mm router diameter
DOGBONE = true; // boolean; open trench has no inside vertical corners
PART = "all"; // bray | bridge | key_right | key_left | all | none
POSE = 0; // fraction 0..1, opposed key adjustment, full -x to full +x; 0.5 neutral

module bridge_tree_keyed_bray(scale=SCALE, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    bt=4*scale; bh=13*scale; bw=9*scale; bd=10*scale; hd=2.5*scale;
    len=30*scale; over=4*scale; bray_l=40*scale;
    kl=18*scale; kb=1.5*scale; kp=0.75*scale;
    ya=-bw/2-7.5*scale; yb=ya+kl; z0=bh-hd;
    slope=(kb-kp)/kl;
    thick=function(y) kb-slope*(y-ya);
    // Offset inclined cheeks by CLR normal to their planes, independently of scale.
    cheek_gap=clr*sqrt(1+slope*slope);
    wall=function(y) bt/2+clr+thick(y)+cheek_gap;
    key_travel=0.8*(yb-bw/2);
    u=2*POSE-1;                    // -1..1, signed adjustment
    shift=slope*key_travel*u;
    assert(scale>0 && clr>0 && bit_d>0);
    assert(POSE>=0 && POSE<=1);
    assert(hd>2*clr && kp>=1.2 && bd-hd-clr>=1.2,
        "coupon too small for printable keys or housing roof");
    assert(over-wall(-bw/2)>1.2, "housing leaves insufficient end cheek");
    assert(PART=="all" || PART=="none" || PART=="bray" || PART=="bridge" ||
        PART=="key_right" || PART=="key_left", "unknown PART");

    module bray() translate([-bt/2,-bray_l/2,0]) cube([bt,bray_l,bh]);
    module bridge() translate([shift,0,0]) difference() {
        translate([-len,-bw/2,z0]) cube([len+over,bw,bd]);
        // Linear walls extend beyond the stock faces: open ends, not blind pocket corners.
        translate([0,0,z0-0.01]) linear_extrude(hd+clr+0.01)
            polygon([[-wall(-bw/2-0.01),-bw/2-0.01],
                     [wall(-bw/2-0.01),-bw/2-0.01],
                     [wall(bw/2+0.01),bw/2+0.01],
                     [-wall(bw/2+0.01),bw/2+0.01]]);
    }
    module key(side) translate([0,side*key_travel*u,z0+clr])
        linear_extrude(hd-2*clr)
            polygon([[side*(bt/2+clr),ya],
                     [side*(bt/2+clr+kb),ya],
                     [side*(bt/2+clr+kp),yb],
                     [side*(bt/2+clr),yb]]);

    if (PART=="all" || PART=="bray") bray();
    if (PART=="all" || PART=="bridge") bridge();
    if (PART=="all" || PART=="key_right") key(1);
    if (PART=="all" || PART=="key_left") key(-1);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"bray\",\"bridge\",\"key_right\",\"key_left\"],\"bear\":[[\"bray\",\"bridge\"],[\"bray\",\"key_right\"],[\"bray\",\"key_left\"],[\"bridge\",\"key_right\"],[\"bridge\",\"key_left\"]],\"moves\":[\"bridge\",\"key_right\",\"key_left\"],\"stays\":[\"bray\"],\"clr\":",clr,",\"print\":{\"bray\":\"+x\",\"bridge\":\"-z\",\"key_right\":\"+z\",\"key_left\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("bray=",bt,"x",bray_l,"x",bh,
        " bridge=",len+over,"x",bw,"x",bd," housing_depth=",hd+clr,
        " housing_width_at_ends=",2*wall(-bw/2),",",2*wall(bw/2),
        " key_length=",kl," key_butt=",kb," key_point=",kp," key_height=",hd-2*clr,
        " taper=",slope," key_travel=",key_travel," bridge_travel=",2*slope*key_travel,
        " shift=",shift," engagement=",bw," roof_gap=",clr,
        " cheek_normal_gap=",clr," fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",bd,"}"));
}
bridge_tree_keyed_bray(EMIT=true);
