// A6-88 — collar housed into the rafter's side, square-ended, pinned. Units: mm.
// Load: collar +/-y force enters the pin in shear through both bore walls; +/-z bears
// on the housing's horizontal walls. The housing floor locates the collar along x.
// Source: web/model.js and INDEX.md, HABS NJ-364 reading; no library needed.
// MEASURED: nothing. Source assumptions: 1 in housing, 1 in pin; CLR UNVERIFIED.
// Source ratios: 4x4 rafter, 5x6 collar, pitch 9.23:12, lengths 12/16/14 in.
// Chosen coupon scale: collar depth 20 mm; full size STOCK=152.4 (6 in).
// CNC: one +x-face setup per member, profile and open housing; drill the pin bores
// from that face (default bore is smaller than BIT_D). Pin is a circular profile.
// Housing runs out through BOTH rafter edges: no internal plan corners to dogbone;
// DOGBONE therefore changes nothing here. Outside profile corners remain square.
// PETG: rafter on x=0, housing up (+x); collar on its -x broad face (+x);
// pin on x=0, upright (+x). Rotate each exported part to the bed; no supports.
// Watch elephant foot at bore mouths; slip pin has no axial latch or strength rating.
// POSE: withdraw pin first, then lift collar +x; assembly is the reverse sequence.
STOCK = 20;         // mm collar depth; full-size 6 in = 152.4 mm
CLR = 0.20;         // mm clearance per face, UNVERIFIED; never scaled
BIT_D = 6.35;       // mm router diameter; pin bores drilled in the same setup
DOGBONE = true;     // bool corner relief enabled; open housing has no inside corners
PITCH = 9.23;       // in rise per 12 in run, source roof pitch
PART = "all";       // rafter | collar | pin | all | none
POSE = 0;           // fraction 0 assembled, 0.5 pin clear, 1 collar removed
FACETS = 48;        // count cylinder facets

module collar_housed_lap(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        pitch=PITCH, PART=PART, POSE=POSE, facets=FACETS, EMIT=false) {
    k = stock/6;
    th = atan(pitch/12);
    sn = sin(th);
    cs = cos(th);
    rt = 4*k;
    ct = 5*k;
    h = k;
    pd = k;
    bore = pd + 2*clr;
    floor_x = rt-h;
    collar_x = floor_x+clr;
    pin_l = collar_x+ct;
    zp = stock/2;
    back = function(z) (z*cs-rt)/sn;
    under = function(z) z*cs/sn;
    yp = (back(zp)+under(zp))/2;
    end_y = 14*k;
    outline = [[-12*k*cs,-12*k*sn], [16*k*cs,16*k*sn],
               [16*k*cs-rt*sn,16*k*sn+rt*cs],
               [-12*k*cs-rt*sn,-12*k*sn+rt*cs]];
    collar_outline = [[back(0),0], [end_y,0], [end_y,stock], [back(stock),stock]];
    pin_pull = (pin_l+ct+h+2*clr)*min(1,2*POSE);
    collar_pull = (ct+h+clr)*max(0,2*POSE-1);
    eps = 0.01;
    assert(stock > 0 && clr > 0 && bit_d > 0 && pitch > 0);
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "rafter" || PART == "collar" || PART == "pin");
    assert(facets >= 24 && floor_x >= 1.2 && pd >= 1.2);
    assert(stock/2-bore/2 >= 1.2 && rt/2-bore/2 >= 1.2,
           "insufficient material beside pin bore");
    assert(back(stock) < end_y, "collar reach does not cover lap");

    // Local 2D (y,z), extrusion along +x; same transform for all fitted features.
    module yz_prism(x, depth) {
        multmatrix([[0,0,1,x],[1,0,0,0],[0,1,0,0],[0,0,0,1]])
            linear_extrude(height=depth) children();
    }
    module pin_bore(x, depth) {
        yz_prism(x,depth) translate([yp,zp]) circle(d=bore,$fn=facets);
    }
    module rafter_cut() {
        // Open band: horizontal walls at -clr and stock+clr, floor at floor_x.
        translate([floor_x,-100*stock,-clr]) cube([h+eps,200*stock,stock+2*clr]);
        pin_bore(-eps,rt+2*eps);
    }
    module rafter() difference() {
        yz_prism(0,rt) polygon(outline);
        rafter_cut();
    }
    module collar() translate([collar_pull,0,0]) difference() {
        yz_prism(collar_x,ct) polygon(collar_outline);
        pin_bore(collar_x-eps,ct+2*eps);
    }
    module pin() yz_prism(pin_pull,pin_l)
        translate([yp,zp]) circle(d=pd,$fn=facets);

    if (PART == "rafter" || PART == "all") rafter();
    if (PART == "collar" || PART == "all") collar();
    if (PART == "pin" || PART == "all") pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rafter\",\"collar\",\"pin\"],",
        "\"bear\":[[\"rafter\",\"collar\"],[\"pin\",\"rafter\"],[\"pin\",\"collar\"]],",
        "\"moves\":[\"pin\",\"collar\"],\"stays\":[\"rafter\",\"collar\"],",
        "\"motion_windows\":{\"collar_moves\":[0.5,1],\"collar_stays\":[[0,0.5]]},",
        "\"clr\":",clr,",\"print\":{\"rafter\":\"+x\",\"collar\":\"+x\",\"pin\":\"+x\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("collar_depth=",stock," rafter_section=",rt,
        " collar_thickness=",ct," housing_depth=",h," backing=",floor_x,
        " lap_along_collar=",rt/sn," pin_d=",pd," bore_d=",bore," pin_length=",pin_l,
        " housing_floor_gap=",clr," housing_wall_gap=",clr," pin_radial_gap=",clr,
        " pin_pull=",pin_pull," collar_pull=",collar_pull,
        " pin_clear_pose=0.5 dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
collar_housed_lap(EMIT=true);
