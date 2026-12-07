// C7-03 Filter bowl: radial O-ring entry; full head and bowl, mm.
// Load: bowl pressure separates -Z; mating helical thread flanks retain it in the head.
// Seal bears radially between bowl groove floor and head bore, above the dry threads.
// Wraps BOSL2 threaded_rod; page dimensions from web/model.js, MEASURED: nothing.
// CHOSEN: custom 38.6 major / 37 minor x 3 thread, 5.8 engagement, outer head radius 22.1; the female thread
// is opened CLR/sin30 = 0.4 radially so the 60-deg flanks sit CLR apart normal to them (Jacob, 2026-10-21);
// enlarged dry skirt clears the free ring before the page's 24..28 entry chamfer.
// CHOSEN: 45-degree upper groove relief and screen-seat underside for support-free printing;
// groove floor remains R14.8, 4.2 wide; screen envelope diameter 25.6 x 0.4 (mesh TBD).
// Bought ISO 3601 metric O-ring 29.6 ID x 3 section; ISO 9044 woven-wire screen cut disc,
// wire/aperture/material unspecified. No inventory or service compatibility is asserted.
// Ring envelope conserves section area during entry; DRAW_CLR avoids coincident seat faces.
// PETG trial: bowl base down (+z), head broad top face down (-z); inspect thread starts,
// groove, layer seams and ring entry for burrs. CLR 0.20 per face UNVERIFIED.
// 44.2 diameter x 42 assembled; no pressure rating, boom duty or seal strength proved.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
BORE = 13;          // mm bowl inside radius, page
WALL = 1.8;         // mm minimum groove-floor wall, page
SKIN = 1.2;         // mm bottom thickness, page
HEIGHT = 38;        // mm bowl height, page
SECTION = 3;        // mm free O-ring section, page trial
GROOVE_W = 4.2;     // mm axial floor width, page
DEPTH = 2.4;        // mm radial gland depth, page
RING_Z = 31;        // mm ring centre, page
HEAD_BOTTOM = 17;   // mm head lower end, page
HEAD_TOP = 42;      // mm head upper face, page
HEAD_WALL = 2.6;    // mm top thickness, page
OUTER_R = 22.1;     // mm head radius, chosen for threaded skirt wall
PORT = 19.05;       // mm unthreaded through port diameter, page chosen 3/4 inch
LEAD_Z = 24;        // mm seal lead-in start, page
LEAD_H = 4;         // mm seal lead-in height, page
THREAD_ROOT = 18.5; // mm custom thread minor radius, chosen
THREAD_DEPTH = 0.8; // mm radial thread height, page crest adapted
PITCH = 3;          // mm thread pitch, page
THREAD_Z = 18;      // mm thread lower end, page
THREAD_L = 6;       // mm two-turn engagement, chosen below seal lead-in
SCREEN_Z = 6;       // mm screen support top, page
SCREEN_T = 0.4;     // mm bought screen envelope thickness, chosen; confirm actual stock
SCREEN_SEAT = 2;    // mm screen support radial width, page
TRAVEL = 22;        // mm screw withdrawal at POSE=1, page
CLR = 0.20;         // mm per-face clearance, UNVERIFIED
DRAW_CLR = 0.05;    // mm bought-envelope seating setback
PART = "all";      // head | bowl | oring | screen | all | none
POSE = 0;          // fraction: 0 assembled, 1 bowl unscrewed and lowered 22 mm
$fn = 64;

module filter_bowl_oring(bore=BORE, wall=WALL, skin=SKIN, height=HEIGHT,
    section=SECTION, groove_w=GROOVE_W, depth=DEPTH, ring_z=RING_Z,
    head_bottom=HEAD_BOTTOM, head_top=HEAD_TOP, head_wall=HEAD_WALL,
    outer_r=OUTER_R, port=PORT, lead_z=LEAD_Z, lead_h=LEAD_H,
    thread_root=THREAD_ROOT, thread_depth=THREAD_DEPTH, pitch=PITCH,
    thread_z=THREAD_Z, thread_l=THREAD_L, screen_z=SCREEN_Z, screen_t=SCREEN_T,
    screen_seat=SCREEN_SEAT, travel=TRAVEL, clr=CLR, draw_clr=DRAW_CLR,
    PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn=FACETS;
    floor_r=bore+wall;
    seal_r=floor_r+depth;
    lip=seal_r-clr;
    mouth=thread_root+clr;
    tc=clr/sin(30);             // radial thread clearance: CLR normal to a 30-deg flank
    g0=ring_z-groove_w/2;
    g1=ring_z+groove_w/2;
    drop=travel*POSE;
    turn=-360*drop/pitch;
    td=2*(thread_root+thread_depth);
    dims=[2*thread_root, 2*thread_root+thread_depth, td];
    assert(POSE>=0 && POSE<=1);
    assert(clr>0 && draw_clr>0 && section>depth);
    assert(groove_w>=section*section/depth && g0>lead_z+lead_h);
    assert(g1+lip-floor_r<height && height+clr<head_top-head_wall);
    assert(thread_z+thread_l==lead_z && thread_z>head_bottom);
    assert(outer_r>thread_root+thread_depth+tc+1.2);
    assert(screen_z-screen_seat>skin && bore>screen_seat);

    module lathe(points) intersection() {
        rotate_extrude() polygon(points);
        cube(1000,center=true);
    }
    // BOSL2 builds an internal mask's profile half a pitch out of phase with the rod; 180 deg puts it back.
    // The helix is phased from the rod's bottom; the bowl's crests stop CLR under the head's shoulder.
    module thread(mask=false) translate([0,0,thread_z]) rotate([0,0,mask ? 180 : 0])
        threaded_rod(d=mask ? [for(d=dims) d+2*tc] : dims,
            l=thread_l-(mask ? 0 : clr), pitch=pitch, anchor=BOTTOM,
            internal=mask, blunt_start=false, bevel=false, $slop=0);
    module head() difference() {
        lathe([[mouth,head_bottom],[outer_r,head_bottom],[outer_r,head_top],
            [port/2,head_top],[port/2,head_top-head_wall],
            [seal_r,head_top-head_wall],[seal_r,lead_z+lead_h],[mouth,lead_z]]);
        // Same helix and phase as bowl, enlarged radially by tc; no extra BOSL2 slop.
        thread(true);
        // Open runout below the first female turn, at the female root radius, lets crests leave the skirt.
        translate([0,0,head_bottom-0.01])
            cylinder(r=thread_root+thread_depth+tc,h=thread_z-head_bottom+0.01);
    }
    module bowl() difference() {
        union() {
            lathe([[0,0],[lip,0],[lip,thread_z-(thread_root-lip)],
                [thread_root,thread_z],[thread_root,thread_z+thread_l],
                [lip,thread_z+thread_l+(thread_root-lip)],
                [lip,g0],[floor_r,g0],[floor_r,g1],
                [lip,g1+lip-floor_r],[lip,height],[bore,height],
                [bore,screen_z],[bore-screen_seat,screen_z],
                [bore-screen_seat,screen_z-screen_seat],
                [bore,screen_z-2*screen_seat],[bore,skin],[0,skin]]);
            thread();
        }
        // Thread primitive includes its solid core; preserve the through bowl cavity.
        translate([0,0,screen_z+0.01]) cylinder(r=bore,h=height);
    }
    // Fitted envelope, not a printed elastomer. Min bore across its whole axial section
    // sets squash conservatively while crossing the conical entry.
    zc=ring_z-drop;
    axial_max=section*section/depth;
    entry_z=zc+axial_max/2;
    bore_at=entry_z<head_bottom ? floor_r+section :
        entry_z<lead_z ? mouth :
        entry_z<lead_z+lead_h ? mouth-(mouth-seal_r)*(entry_z-lead_z)/lead_h : seal_r;
    radial=min(section,max(depth,bore_at-floor_r));
    axial=section*section/radial;
    module oring() translate([0,0,zc]) rotate_extrude()
        translate([floor_r+radial/2,0]) scale([(radial-2*draw_clr)/2,(axial-2*draw_clr)/2]) circle(r=1);
    module screen() translate([0,0,screen_z+draw_clr-drop])
        cylinder(r=bore-clr-draw_clr,h=screen_t);

    if(PART=="head" || PART=="all") head();
    if(PART=="bowl" || PART=="all") translate([0,0,-drop]) rotate([0,0,turn]) bowl();
    if(PART=="oring" || PART=="all") oring();
    if(PART=="screen" || PART=="all") screen();
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"head\",\"bowl\",\"oring\",\"screen\"],\"bear\":[[\"head\",\"bowl\"],[\"head\",\"oring\"],[\"bowl\",\"oring\"],[\"bowl\",\"screen\"]],\"moves\":[\"bowl\",\"oring\",\"screen\"],\"stays\":[\"head\"],\"clr\":",clr,",\"print\":{\"head\":\"-z\",\"bowl\":\"+z\"},\"bought\":[\"oring\",\"screen\"]}"));
    if(EMIT) echo("DERIVED",str("thread_major=",td," thread_minor=",2*thread_root,
        " pitch=",pitch," engagement=",thread_l-clr," thread_radial_clr=",tc," flank_normal_gap=",tc*sin(30)," turns=",thread_l/pitch,
        " travel=",drop," screw_degrees=",turn," gland_floor_radius=",floor_r,
        " gland_width=",groove_w," radial_depth=",depth," squeeze_percent=",100*(1-depth/section),
        " rectangular_gland_fill_percent=",100*PI*section*section/(4*depth*groove_w),
        " free_ring_ID=",2*floor_r," ring_radial=",radial," ring_axial=",axial,
        " screen_diameter=",2*(bore-clr)," screen_seat_width=",screen_seat,
        " assembled_height=",head_top," diameter=",2*outer_r," fit_verified=0 pressure_rating=none"));
}
filter_bowl_oring(EMIT=true,FACETS=$fn);
