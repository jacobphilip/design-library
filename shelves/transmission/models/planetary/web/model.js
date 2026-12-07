// @lib ../planetary.mesh.js
// T1-06: six exported solids, fixed ring, sun input and carrier output.
// Page and SCAD sweep sun 360 degrees; carrier_sweep is quoted from DERIVED.
// planetary_data() delegates positions/phases to BOSL2 planetary_gears().
// Its planet_spins expression supplies the phase delta, not a new gear primitive.
// Sun/planet top grooves and the carrier's underside witness are already in the solid.
// Print gears flat and carrier plate down. Elevation is a diagram, not a section.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['192 poses, no overlap; all six meshes bearing 0.181–0.191 mm', 'ok'];   // solid.sh 2026-09-22
  function variant(P) { return MESH.data.variants[P.variant || 'default']; }
  function derive(P) {
    const D = {}, text = variant(P).derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g)) {
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    }
    return D;
  }
  function part(P, name) {
    const key = (P.variant || 'default') + '/' + name;
    return cache[key] || (cache[key] = MESH.geo(variant(P).parts[name]));
  }
  function piece(n, tag, geo, explode) {
    return { part: n, tag, geos: [geo], at: [0, 0, 0], explode };
  }
  function spin(P, name, x, y, angle) {
    return part(P, name).clone().translate(-x, -y, 0).rotateZ(angle * rad).translate(x, y, 0);
  }
  const params = { s: 0, focus: 'all', clr: 0.2 };
  function motion(P, D, i) {
    const orbit = P.s * D.carrier_sweep, sun = P.s * D.sun_sweep;
    const angle = i * D.equal_spacing + orbit;
    // planetary_gears: planet_spin=-sun_spin*ns/np;
    // planet_spins[i]=(ns/np)*(ang-90)+90+ang+180/np+planet_spin.
    // Subtract its POSE=0 phase; the mesh already contains that initial orientation.
    const phase = D.planet_phases[i] + (1 + D.sun_teeth / D.planet_teeth) * orbit
      - sun * D.sun_teeth / D.planet_teeth;
    return { x: D.orbit_radius * Math.cos(angle * rad), y: D.orbit_radius * Math.sin(angle * rad),
      spin: phase - D.planet_phases[i] };
  }
  function pieces(P, D) {
    const out = [piece(1, 'sun', spin(P, 'sun', 0, 0, P.s * D.sun_sweep), [0, 0, 22]),
      piece(2, 'ring', part(P, 'ring').clone(), [0, 0, 0]),
      piece(3, 'carrier', spin(P, 'carrier', 0, 0, P.s * D.carrier_sweep), [0, 0, -24])];
    for (let i = 0; i < D.planets; i++) {
      const q = D.planet_positions_now[i], m = motion(P, D, i), name = 'planet' + (i + 1);
      const geo = part(P, name).clone().translate(-q[0], -q[1], 0)
        .rotateZ(m.spin * rad).translate(m.x, m.y, 0);
      out.push(piece(i + 4, name, geo, [0, 0, 22]));
    }
    return out;
  }
  Atlas.run({
    title: 'Planetary', eyebrow: 'Transmission / T1-06',
    blurb: 'A robot-joint reduction: sun in, carrier out, ring fixed to the frame.',
    how: [
      '<b>The honest ratio.</b> A five-to-one request goes through the tooth-count solver. Its selected counts and realized ratio appear below; the requested ratio is not the delivered ratio.',
      '<b>Follow both motions.</b> Each planet orbits with the carrier and spins on its integral pin. The top grooves reveal spin; the carrier also has a blind underside witness.',
      '<b>Load path.</b> Sun flanks push the planets, which load the carrier pins. The fixed ring sends the reaction into the frame. Provide bearings and axial retention.',
      '<b>Making.</b> Print gears flat and the carrier plate down. Check journal fit and retention on the bench.',
    ],
    public: {
      title: 'Planetary', eyebrow: 'Transmission / robot joint',
      blurb: 'A central input drives an orbiting carrier inside a stationary ring.',
      how: [
        '<b>Two motions at once.</b> Follow a groove on a planet: it turns around its pin as the pin travels around the sun.',
        '<b>Fix the ring.</b> The outer gear is attached to the frame. The carrier beneath the planets is the rotating output.',
        '<b>Ratio.</b> The requested reduction is approximate; the actual tooth counts determine the result below.',
        '<b>Making.</b> Print gears flat and carrier plate down. Add bearings and retainers, then check the fits.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'orbit and spin', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — one sun turn', min: 0, max: 1, step: 0.005, affects: 'all' },
    ],
    readouts: (P, D) => [
      ['Requested / realized ratio', '5:1 was requested; the solver selected ' + D.sun_teeth + ':' +
        D.planet_teeth + ':' + D.ring_teeth + ' = 96/19 = ' + D.ratio.toFixed(2) + ':1', 'ok'],
      ['Sun / carrier sweep', D.sun_sweep + '° / ' + D.carrier_sweep + '° — same direction', 'ok'],
      ['Ring', 'Fixed to the frame throughout the stroke', 'ok'],
      ['Planet orbit radius', D.orbit_radius + ' mm', 'ok'],
      ['Planet pitch radius', D.planet_pitch_radius + ' mm', 'ok'],
      ['Initial planet phases', D.planet_phases.join('° / ') + '°', 'ok'],
      ['Journal radial allowance', D.pin_clr + ' mm', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['sun', 'ring', 'carrier', 'planet1', 'planet2', 'planet3'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: ['sun', 'carrier', 'planet1', 'planet2', 'planet3'], stays: ['ring'] },
    at: [0, 0, 0],
    view: (P, D) => {
      const q = motion(P, D, 0);
      return P.focus === 'detail'
        ? { center: [q.x, q.y, 0], span: D.planet_pitch_radius * 3.2, theta: -0.7, phi: 0.3 }
        : { center: [0, 0, D.plate_z / 2], span: D.ring_radius * 2.6, theta: -0.65, phi: 0.45 };
    },
    elevationBox: '-72 -72 144 156',
    elevation: (svg, P, D) => {
      let out = `<circle r="${D.orbit_radius}" fill="none" stroke="var(--ink)" stroke-dasharray="2 2"/>`;
      for (let i = 0; i < D.planets; i++) {
        const q = motion(P, D, i), a = (D.planet_phases[i] + q.spin) * rad;
        out += `<circle cx="${q.x}" cy="${-q.y}" r="${D.planet_pitch_radius}" fill="none" stroke="var(--p${i + 6})"/>
          <path d="M 0 0 L ${q.x} ${-q.y} l ${D.planet_pitch_radius * Math.cos(a)} ${-D.planet_pitch_radius * Math.sin(a)}"
            fill="none" stroke="var(--ink)"/>`;
      }
      svg.innerHTML = out + `<text x="-69" y="73" font-size="3" fill="var(--ink)">Orbit / spin diagram, not a section.</text>
        <text x="-69" y="79" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
