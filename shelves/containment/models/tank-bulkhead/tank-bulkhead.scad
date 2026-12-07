// C7-01 wet-side tank bulkhead: fitting plus tank-wall coupon, mm.
// Head acts +Z on the wet flange; its +Z land loads sheet gasket, wall, then jam nut.
// Nut preload squeezes the gasket; thread flanks carry the axial reaction.
// Wraps BOSL2/threading.scad for a real ISO metric external thread, not page rings.
// MEASURED: nothing. Page defaults: 34 flange OD, 2.6 flange, 24 length, 10.8 bore,
// 43 panel OD, 4 panel thickness, 3 sheet, 28 free gasket OD, 20% trial squeeze.
// CHOSEN: M20x2.5 / ISO 4035 M20 jam nut (30 AF, 10 thick), replacing proxy threads/nut.
// Hole and cut-sheet ID follow thread OD + 2*CLR; sheet material/standard unspecified.
// Bought sheet is cut to the stated dimensions, not a claimed standard gasket size.
// CLR is UNVERIFIED; the purchased nut must be tried on this printed nominal thread.
// POSE 0 clamped; POSE 1 releases sheet squeeze by backing nut off on its helix.
// Axial CLR gaps and DRAW_CLR under-size are display allowances, not preload simulation.
// PETG: fitting flange -Z face down (+z), coupon flat (+z); no supports intended.
// Watch thread accuracy, flange flatness, layer leaks and creep; low-head test coupon only.
// Actual tank head/material and sealing performance remain unknown; no service rating.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
FLANGE_D = 34;       // mm outside diameter, page
FLANGE_H = 2.6;      // mm flange thickness, page
LENGTH = 24;         // mm overall fitting length, page
BORE_D = 10.8;       // mm open flow bore, page
THREAD_D = 20;       // mm chosen ISO metric nominal diameter
PITCH = 2.5;         // mm chosen M20 coarse pitch
PANEL_D = 43;        // mm coupon outside diameter, page
PANEL_H = 4;         // mm tank-wall coupon thickness, page
GASKET_H = 3;        // mm free cut-sheet thickness, page
GASKET_D = 28;       // mm free cut-sheet outside diameter, page
SQUEEZE = 20;        // percent chosen trial compression, page; UNVERIFIED
NUT_AF = 30;         // mm ISO 4035 M20 nut across flats
NUT_H = 10;          // mm ISO 4035 M20 nut thickness
CLR = 0.20;          // mm per face, UNVERIFIED; never scales
DRAW_CLR = 0.05;     // mm bought envelope under nominal at seating faces
PART = "all";        // fitting | panel | gasket | nut | all | none
POSE = 0;            // fraction: 0 clamped, 1 released; unscrew nut through squeeze travel
$fn = 64;           // facets

module tank_bulkhead(flange_d=FLANGE_D, flange_h=FLANGE_H, length=LENGTH, bore_d=BORE_D,
        thread_d=THREAD_D, pitch=PITCH, panel_d=PANEL_D, panel_h=PANEL_H,
        gasket_h=GASKET_H, gasket_d=GASKET_D, squeeze=SQUEEZE,
        nut_af=NUT_AF, nut_h=NUT_H, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    hole = thread_d + 2*clr;
    compression = gasket_h*squeeze/100;
    gh = gasket_h - compression*(1-POSE);
    gr = sqrt((hole/2)^2 + ((gasket_d/2)^2-(hole/2)^2)*gasket_h/gh);
    panel_z = flange_h + clr + gh + clr;
    nut_z = panel_z + panel_h + clr;
    root_d = thread_d - 2*cos(30)*5/8*pitch;
    engagement = min(nut_h, length-nut_z);
    assert(POSE >= 0 && POSE <= 1);
    assert(clr > 0 && draw_clr > 0 && draw_clr < clr);
    assert(gasket_h > 2*draw_clr && squeeze >= 0 && squeeze < 50);
    assert(root_d > bore_d + 2*2.6, "thread root wall below page W06 2.6 mm");
    assert(flange_h > 0 && length > flange_h && pitch > 0);
    assert(hole < gasket_d && 2*gr < flange_d && flange_d <= panel_d);
    assert(nut_af > hole && nut_h > 2*draw_clr && engagement >= 2*pitch,
        "insufficient nut engagement");
    assert(PART == "all" || PART == "none" || PART == "fitting" || PART == "panel"
        || PART == "gasket" || PART == "nut");

    module annulus(od, id, h) difference() {
        cylinder(d=od, h=h);
        translate([0,0,-0.01]) cylinder(d=id, h=h+0.02);
    }
    module fitting() difference() {
        union() {
            cylinder(d=flange_d, h=flange_h);
            // Start within flange: a volumetric join, no coincident thread/flange seam.
            translate([0,0,flange_h-0.1]) threaded_rod(d=thread_d,
                l=length-flange_h+0.1, pitch=pitch, bevel1=false, bevel2=true, anchor=BOTTOM);
        }
        translate([0,0,-0.01]) cylinder(d=bore_d, h=length+0.02);
    }
    if (PART == "fitting" || PART == "all") fitting();
    if (PART == "panel" || PART == "all") translate([0,0,panel_z])
        annulus(panel_d, hole, panel_h);
    // Plain bought envelopes; gasket annular volume conserved before display under-sizing.
    if (PART == "gasket" || PART == "all") translate([0,0,flange_h+clr+draw_clr])
        annulus(2*gr-2*draw_clr, hole+2*draw_clr, gh-2*draw_clr);
    // Bore clears the thread crests: an envelope, not a second threaded solid.
    if (PART == "nut" || PART == "all") translate([0,0,nut_z+draw_clr])
        rotate([0,0,360*compression*POSE/pitch]) difference() {
            cylinder(d=(nut_af-2*draw_clr)/cos(30), h=nut_h-2*draw_clr, $fn=6);
            translate([0,0,-0.01]) cylinder(d=hole+2*draw_clr, h=nut_h+0.02);
        }
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"fitting\",\"panel\",\"gasket\",\"nut\"],",
        "\"bear\":[[\"fitting\",\"gasket\"],[\"gasket\",\"panel\"],[\"panel\",\"nut\"],[\"fitting\",\"nut\"]],",
        "\"moves\":[\"panel\",\"gasket\",\"nut\"],\"stays\":[\"fitting\"],",
        "\"clr\":",clr,",\"print\":{\"fitting\":\"+z\",\"panel\":\"+z\"},",
        "\"bought\":[\"gasket\",\"nut\"]}"));
    if (EMIT) echo("DERIVED", str("thread=M",thread_d,"x",pitch," nut=ISO4035",
        " hole_d=",hole," bore_d=",bore_d," root_wall=",(root_d-bore_d)/2,
        " gasket_free_id=",hole," gasket_free_od=",gasket_d," gasket_h=",gh,
        " gasket_od=",2*gr," land_margin=",flange_d/2-gr,
        " squeeze_percent=",squeeze*(1-POSE)," engagement=",engagement,
        " release_travel=",compression," nut_turns=",compression*POSE/pitch,
        " panel_z=",panel_z," fit_verified=0 head_verified=0"));
}
tank_bulkhead(EMIT=true, FACETS=$fn);
