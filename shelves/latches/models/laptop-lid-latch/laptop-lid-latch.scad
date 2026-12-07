// L4-10 Laptop lid latch; functional coupon, not a laptop replacement. Units mm.
// Load +Z: keeper lip top -> hook underside -> slider shoulders -> cover -> housing.
// MEASURED: nothing. web/model.js supplies W50, D12, wall2.4, hook18x7x4.2,
// reach8, overlap5, travel9, lip16, keeper3x7. No library; plain solids only.
// CHOSEN: separate bonded cover (four printed bodies, not grade's three estimate),
// wider housing to restore both walls; neck/thumb 3 mm only through the cover slot, HOOK_W above.
// CHOSEN: cover underside at slider top + CLR; 16 mm installed spring length instead
// of page's 10, leaving 7 mm at full travel. Spring: helical compression, DIN EN 13906-1,
// OD4, free length >16, solid height <7 mm; rate/preload/load UNVERIFIED. No stock claimed.
// Cover bonded on its perimeter lands with bought ACRYLIC ADHESIVE TRANSFER TAPE, 0.20 mm
// (8 mil) adhesive film with no carrier, cut as one frame. Bond strength UNVERIFIED.
// Spring and slider into the open housing; slide the cover on from +x, bond it; keeper to lid.
// Retract manually when closing: square hook has no automatic closing ramp.
// PETG: housing floor down +Z, cover top down -Z, slider/keeper broad +Y faces
// down (-Y build). Watch slot elephant foot, hook layer bonding, tape peel and fit.
// Teaching page remains an independent section drawing. CLR per face UNVERIFIED.
W = 50; // mm housing length
D = 12; // mm page housing depth; restored walls expand this as required
WALL = 2.4; // mm floor and wall thickness
HOOK_L = 18; // mm slider length
HOOK_W = 7; // mm slider and upper hook width
HOOK_H = 4.2; // mm slider thickness
HOOK_T = 3; // mm hook upright length and lip thickness
NECK = 3; // mm chosen neck/tab width across y
REACH = 8; // mm hook overhang
ENGAGE = 5; // mm seated hook overlap
TRAVEL = 9; // mm slider stroke
Z_LIP = 16; // mm hook underside level
THUMB = 8; // mm thumb length
THUMB_H = 3.6; // mm thumb height above roof
SPRING_LEN = 16; // mm chosen installed spring length
SPRING_D = 4; // mm nominal bought spring OD
KEEPER_T = 3; // mm keeper thickness
KEEPER_H = 7; // mm keeper upright height
COVER_T = 2.4; // mm chosen separate cover thickness
TAPE_T = 0.20; // mm chosen transfer tape thickness
CLR = 0.20; // mm clearance per face UNVERIFIED
DRAW_CLR = 0.05; // mm bought envelope setback at mating faces
PART = "all"; // housing | cover | slider | keeper | spring | tape | all | none
POSE = 0; // fraction: 0 held, 1 slid -X and released
$fn = 24;

module laptop_lid_latch(w=W, d=D, wall=WALL, hook_l=HOOK_L, hook_w=HOOK_W,
    hook_h=HOOK_H, hook_t=HOOK_T, neck=NECK, reach=REACH, engage=ENGAGE,
    travel=TRAVEL, z_lip=Z_LIP, thumb=THUMB, thumb_h=THUMB_H,
    spring_len=SPRING_LEN, spring_d=SPRING_D, keeper_t=KEEPER_T,
    keeper_h=KEEPER_H, cover_t=COVER_T, tape_t=TAPE_T, clr=CLR,
    draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=24) {
    depth=max(d,hook_w+2*clr+2*wall);
    floor_z=wall+clr;
    roof=floor_z+hook_h+clr;
    land=roof-tape_t;
    x0=wall+spring_len;
    nose=x0+hook_l;
    tip=nose+reach;
    dx=-travel*POSE;
    slot0=x0+3-travel-clr;
    slot1=nose+clr;
    slotw=neck+2*clr;
    zw=roof+cover_t+clr; // slider widens to hook_w CLR above the cover top
    // Rest stop is the right end wall, with the same running clearance.
    endx=x0+hook_l+clr;
    keeper_x=tip-engage;
    assert(POSE>=0 && POSE<=1 && clr>0);
    assert(travel>engage && spring_len-travel>spring_d);
    assert(slot0>wall && endx+wall<=w);
    assert(hook_w-slotw>=2.4 && land>wall);
    assert(roof+cover_t<z_lip-keeper_t-clr && zw+0.5<roof+cover_t+thumb_h);
    assert(tape_t>2*draw_clr && neck>1.2);
    // The slot runs out the cover's +x end: the hook and thumb tops are wider than it, so
    // the cover slides on along the neck from +x; it can't drop over a fitted slider.
    module slot() translate([slot0,-slotw/2,roof-1])
        cube([w+1-slot0,slotw,cover_t+2]);
    module housing() union() {
        translate([0,-depth/2,0]) cube([w,depth,wall]);
        for(y=[-depth/2,depth/2-wall])
            translate([0,y,0]) cube([w,wall,land]);
        translate([0,-depth/2,0]) cube([wall,depth,land]);
        translate([endx,-depth/2,0]) cube([wall,depth,land]);
    }
    module cover() difference() {
        translate([0,-depth/2,roof]) cube([w,depth,cover_t]);
        slot();
    }
    module slider() translate([dx,0,0]) union() {
        translate([x0,-hook_w/2,floor_z]) cube([hook_l,hook_w,hook_h]);
        // Neck and thumb are NECK wide only through the cover slot (to zw), HOOK_W above it,
        // so printed -y each grows from the bed instead of hanging 2 mm over it.
        translate([nose-hook_t,-neck/2,floor_z])
            cube([hook_t,neck,zw+0.5-floor_z]);
        translate([nose-hook_t,-hook_w/2,zw])
            cube([hook_t,hook_w,z_lip+0.5-zw]); // ends inside the hook top, no shared top face
        translate([nose-hook_t,-hook_w/2,z_lip])
            cube([hook_t+reach,hook_w,hook_t]);
        translate([x0+3,-neck/2,floor_z])
            cube([thumb,neck,zw+0.5-floor_z]);
        translate([x0+3,-hook_w/2,zw])
            cube([thumb,hook_w,roof+cover_t+thumb_h-zw]);
    }
    module keeper() union() {
        translate([keeper_x,-hook_w/2,z_lip-keeper_t-clr])
            cube([engage+clr+keeper_t,hook_w,keeper_t]);
        translate([tip+clr,-hook_w/2,z_lip-keeper_t-clr])
            cube([keeper_t,hook_w,keeper_h]);
        translate([tip+clr,-hook_w/2,z_lip-keeper_t-clr+keeper_h-wall])
            cube([12,hook_w,wall]);
    }
    module spring() translate([wall+draw_clr,0,floor_z+hook_h/2])
        rotate([0,90,0]) cylinder(d=spring_d-2*draw_clr,
            h=spring_len-travel*POSE-2*draw_clr,$fn=FACETS);
    // Bought: acrylic adhesive transfer tape, 0.20 mm (8 mil) adhesive, no carrier, cut to this frame.
    module tape() difference() {
        translate([draw_clr,-depth/2+draw_clr,land+draw_clr])
            cube([endx+wall-2*draw_clr,depth-2*draw_clr,tape_t-2*draw_clr]);
        translate([wall-draw_clr,-hook_w/2-clr-draw_clr,land])
            cube([endx-wall+2*draw_clr,hook_w+2*clr+2*draw_clr,tape_t+1]);
    }
    if(PART=="housing" || PART=="all") housing();
    if(PART=="cover" || PART=="all") cover();
    if(PART=="slider" || PART=="all") slider();
    if(PART=="keeper" || PART=="all") keeper();
    if(PART=="spring" || PART=="all") spring();
    if(PART=="tape" || PART=="all") tape();
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"housing\",\"cover\",\"slider\",\"keeper\",\"spring\",\"tape\"],\"bear\":[[\"housing\",\"slider\"],[\"cover\",\"slider\"],[\"slider\",\"keeper\"],[\"spring\",\"housing\"],[\"spring\",\"slider\"],[\"tape\",\"housing\"],[\"tape\",\"cover\"]],\"moves\":[\"slider\",\"spring\"],\"stays\":[\"housing\",\"cover\",\"keeper\",\"tape\"],\"clr\":",clr,",\"print\":{\"housing\":\"+z\",\"cover\":\"-z\",\"slider\":\"-y\",\"keeper\":\"-y\"},\"bought\":[\"spring\",\"tape\"]}"));
    if(EMIT) echo("DERIVED",str("housing=",w,"x",depth," roof_z=",roof,
        " overlap=",engage-travel*POSE," release_margin=",travel-engage,
        " travel=",travel," slot=",slot1-slot0,"x",slotw,
        " shoulder_capture_each=",(hook_w-slotw)/2," spring_OD=",spring_d,
        " spring_length=",spring_len-travel*POSE," spring_min_length=",spring_len-travel,
        " spring_free_length_must_exceed=",spring_len," keeper_gap=",clr,
        " tape=acrylic_adhesive_transfer_tape tape_thickness=",tape_t," fit_verified=0 load_verified=0"));
}
laptop_lid_latch(EMIT=true,FACETS=$fn);
