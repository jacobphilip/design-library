// @lib ../roller-chain-sprocket.mesh.js
// T1-14: exported #40 sprocket and bought five-roller chain coupon.
// Page and SCAD sweep one tooth pitch, 24 degrees: POSE=s in both modules.
// roller_chain_sprocket() and roller_chain_span() both use zrot(step*pose).
// The finite wrapped coupon and the solid's witness groove distinguish all three frames.
// CHOICE: show seated wrap motion only, not chain entry, exit or a complete chain loop.
// Chain explode jumps clear of the wrap, as the belt does in gt2-pulley.
// Tooth form follows the source's ANSI B29.1 formulas; compliance is not verified.
// Print sprocket flat; buy the chain. Elevation is a diagram, not mesh verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['48 poses, no overlap; rollers seated on the teeth at 0.000 mm', 'ok'];   // solid.sh 2026-09-23, both-way contact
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
  const params = { s: 0, focus: 'all', clr: MESH.data.variants.default.manifest.clr };
  function motion(P, D) {
    const a = P.s * D.sweep * rad;
    // rc_roller(0) = seat_c + [0,-seat_offset], then zrot(step*POSE).
    const r = D.pitch_diameter / 2 - D.seat_offset;
    return { a, x: -r * Math.sin(a), y: r * Math.cos(a) };
  }
  function pieces(P, D) {
    const q = motion(P, D);
    return [piece(1, 'sprocket', part(P, 'sprocket').clone().rotateZ(q.a), [0, 0, 0]),
      { ...piece(2, 'chain', part(P, 'chain').clone().rotateZ(q.a),
        [-60 * Math.sin(q.a), 60 * Math.cos(q.a), 0]), jump: true }];
  }
  Atlas.run({
    title: 'Roller chain sprocket', eyebrow: 'Transmission / T1-14',
    blurb: 'A fifteen-tooth printed wheel seats bought #40 chain at the farm-size pitch.',
    how: [
      '<b>Load path.</b> A bought roller bears on the tooth gap and working flank, carrying chain pull through the printed sprocket to its shaft bore.',
      '<b>Watch one roller.</b> The focus view follows the middle roller seated between two teeth. The five-roller coupon turns with the wheel while it remains in the wrap.',
      '<b>Tooth form.</b> The source follows ANSI B29.1 seating and working-arc formulas. Its topping arc and tip land are an engineering reconstruction; compliance with the standard is not verified.',
      '<b>Making.</b> Print the sprocket flat and buy the chain. The joined plates are a display coupon, not a printable chain or a simulation of links entering and leaving engagement. Check actual chain and shaft fits.',
    ],
    public: {
      title: 'Roller chain sprocket', eyebrow: 'Transmission / chain drive',
      blurb: 'A printed wheel engages bought #40 roller chain, with one roller seated in each tooth gap.',
      how: [
        '<b>Follow the roller.</b> Chain pull reaches the wheel through the roller against a tooth flank. Choose the close view to inspect one seated roller.',
        '<b>The short chain.</b> This bought-chain coupon stays wrapped as the wheel turns. It shows engagement, without modelling the links arriving or leaving.',
        '<b>Tooth form.</b> The source follows ANSI B29.1 formulas, but compliance is not verified. The topping arc is a reconstruction that still needs comparison with the standard.',
        '<b>Making.</b> Print the wheel flat; buy the chain and check its fit. The joined display plates do not make a working printable chain.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'roller in its gap', set: { focus: 'detail' } }],
        note: 'Camera only — follows the middle roller, looking between the chain plates.' },
      { key: 's', label: 'Drive — one tooth pitch', min: 0, max: 1, step: 0.005, affects: 'all',
        note: 'The sprocket and seated coupon rotate together through 24°, exactly as POSE=s in the source.' },
    ],
    readouts: (P, D) => [
      ['Pitch diameter', D.pitch_diameter.toFixed(2) + ' mm', 'ok'],
      ['Outside diameter', D.outside_diameter.toFixed(2) + ' mm', 'ok'],
      ['Chain pitch / teeth', D.pitch + ' mm / ' + D.teeth + ' teeth', 'ok'],
      ['Chain travel per revolution', D.travel_per_rev.toFixed(1) + ' mm', 'ok'],
      ['Roller diameter', D.roller_d.toFixed(2) + ' mm — bought chain', 'ok'],
      ['Tooth form', 'Follows ANSI B29.1 formulas; compliance not verified', 'warn'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: [{ n: 1, name: 'sprocket', tok: '--p3', status: 'print' },
      { n: 2, name: 'chain', tok: '--p4', status: 'buy' }],
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: ['sprocket', 'chain'], stays: [] },
    at: [0, 0, 0],
    view: (P, D) => {
      const q = motion(P, D);
      return P.focus === 'detail'
        ? { center: [q.x, q.y, 0], span: D.pitch * 2.1, theta: q.a + Math.PI / 2 - 0.8, phi: 1.35 }
        : { center: [0, 1, 0], span: D.outside_diameter * 1.35, theta: 0.7, phi: 0.6 };
    },
    elevationBox: '-42 -42 84 97',
    elevation: (svg, P, D) => {
      const q = motion(P, D), r = D.pitch_diameter / 2;
      let out = `<circle r="${r}" fill="none" stroke="var(--p3)" stroke-dasharray="2 2"/>`;
      const points = [];
      for (let k = -2; k <= 2; k++) {
        // rc_roller(k), including the common seating offset BEFORE the rigid rotation.
        const b = -k * D.sweep * rad, x0 = -r * Math.sin(b), y0 = r * Math.cos(b) - D.seat_offset;
        const x = x0 * Math.cos(q.a) - y0 * Math.sin(q.a), y = x0 * Math.sin(q.a) + y0 * Math.cos(q.a);
        points.push(`${x},${-y}`);
        out += `<circle cx="${x}" cy="${-y}" r="${D.roller_d / 2}" fill="none" stroke="var(--p4)"/>`;
      }
      svg.innerHTML = out + `<polyline points="${points.join(' ')}" fill="none" stroke="var(--p4)"/>
        <path d="M 0 0 L ${q.x} ${-q.y}" stroke="var(--p3)"/>
        <text x="-40" y="44" font-size="3" fill="var(--ink)">Pitch / roller diagram, not a section.</text>
        <text x="-40" y="50" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
