/* ==========================================================================
   Doces em 3D. Tudo aqui é modelado por código com Three.js (sem arquivos .glb).
   São dois: a trufa que abre e o brigadeiro que ganha granulado.
   ========================================================================== */
window.Doces = (() => {
  const T = THREE;

  /* ---------- utilitários ---------- */
  // número "aleatório" com semente: o doce sai sempre igual
  function sorteio(semente) {
    let s = semente;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // textura de relevo: pontinhos que dão cara de chocolate e massa
  let relevo;
  function texturaRelevo() {
    if (relevo) return relevo;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const r = sorteio(7);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      const v = Math.floor(90 + r() * 90);
      g.fillStyle = `rgba(${v},${v},${v},.5)`;
      g.beginPath();
      g.arc(r() * 256, r() * 256, 0.5 + r() * 2.2, 0, 7);
      g.fill();
    }
    relevo = new T.CanvasTexture(c);
    relevo.wrapS = relevo.wrapT = T.RepeatWrapping;
    relevo.repeat.set(3, 2);
    return relevo;
  }

  const liso = (cor, extra) =>
    new T.MeshPhysicalMaterial({ color: cor, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25, ...extra });

  function malha(geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  function grupo(...filhos) {
    const g = new T.Group();
    filhos.forEach(f => f && g.add(f));
    return g;
  }

  // esfera levemente torta, como a que é enrolada à mão
  function bolinha(raio, torto = 0.02, seg = 64) {
    const geo = new T.SphereGeometry(raio, seg, Math.round(seg * 0.75));
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const n = Math.sin(x * 3.1 + 1) * Math.sin(y * 2.7 + 2) * Math.sin(z * 3.3) + 0.4 * Math.sin(x * 7 + y * 5) * Math.sin(z * 6);
      const k = 1 + n * torto;
      p.setXYZ(i, x * k, y * k, z * k);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // pontos espalhados por igual numa esfera
  function pontosEsfera(n, semente = 3) {
    const r = sorteio(semente), lista = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * (i + 0.5)) / n;
      const a = i * 2.39996 + r() * 0.35;
      const s = Math.sqrt(1 - y * y);
      lista.push(new T.Vector3(Math.cos(a) * s, y, Math.sin(a) * s));
    }
    // embaralha para aparecerem em ordem solta
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [lista[i], lista[j]] = [lista[j], lista[i]];
    }
    return lista;
  }

  const geoGranulado = () => new T.CapsuleGeometry(0.036, 0.15, 3, 8);
  // fio de chocolate em zigue-zague sobre a bolinha
  function fio(raio, cor, voltas = 4.5) {
    const pts = [];
    for (let i = 0; i <= 160; i++) {
      const t = i / 160;
      const x = (t - 0.5) * 1.5 * raio;
      const lim = Math.sqrt(Math.max(0, 0.72 * raio * raio - x * x));
      const z = Math.sin(t * Math.PI * 2 * voltas) * lim * 0.92;
      pts.push(new T.Vector3(x, Math.sqrt(Math.max(0.02, raio * raio * 1.012 - x * x - z * z)), z));
    }
    return malha(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 320, 0.04 * raio, 8), liso(cor));
  }

  /* ---------- trufa que abre (usada na abertura do site) ---------- */
  function trufaAberta() {
    const casca = liso('#4a2413', { bumpMap: texturaRelevo(), bumpScale: 0.6 });
    const dentro = new T.MeshStandardMaterial({ color: '#5b2e18', roughness: 0.5, side: T.BackSide });
    const borda = new T.MeshStandardMaterial({ color: '#6b3a20', roughness: 0.55, side: T.DoubleSide });
    const metade = sinal => {
      const ini = sinal > 0 ? 0 : Math.PI / 2;
      const anel = malha(new T.RingGeometry(0.85, 1, 72), borda);
      anel.rotation.x = Math.PI / 2;
      return grupo(
        malha(new T.SphereGeometry(1, 72, 32, 0, Math.PI * 2, ini, Math.PI / 2), casca),
        malha(new T.SphereGeometry(0.85, 48, 24, 0, Math.PI * 2, ini, Math.PI / 2), dentro),
        anel
      );
    };
    const topo = metade(1), base = metade(-1);
    topo.add(fio(1, '#fff3df'));
    const ganache = malha(bolinha(0.78, 0.05), liso('#7a4124', { roughness: 0.22, clearcoat: 1 }));
    const g = grupo(topo, ganache, base);
    g.userData = { topo, base, ganache };
    return g;
  }

  /* ---------- brigadeiro que ganha granulado ---------- */
  function brigadeiroVivo(n = 460) {
    const massa = malha(bolinha(1, 0.02), liso('#4b2412', { roughness: 0.4 }));
    const inst = new T.InstancedMesh(geoGranulado(), liso('#2c130a', { roughness: 0.35 }), n);
    inst.castShadow = true;
    inst.frustumCulled = false;
    const r = sorteio(21), eixo = new T.Vector3(0, 1, 0);
    const dados = pontosEsfera(n, 5).map(p => {
      const tang = new T.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(p).normalize();
      return {
        fim: p.clone().multiplyScalar(1.025),
        ini: p.clone().multiplyScalar(3.4 + r() * 3).add(new T.Vector3((r() - 0.5) * 2, (r() - 0.5) * 2, 0)),
        q: new T.Quaternion().setFromUnitVectors(eixo, tang),
        giro: r() * 9
      };
    });
    const o = new T.Object3D(), qg = new T.Quaternion(), ax = new T.Vector3(1, 0.4, 0.2).normalize();
    // p de 0 a 1: quantos já grudaram. Devolve a contagem.
    function cobrir(p) {
      let grudados = 0;
      dados.forEach((d, i) => {
        const inicio = (i / n) * 0.78;
        let t = Math.min(1, Math.max(0, (p - inicio) / 0.2));
        if (t >= 1) grudados++;
        t = t * t * (3 - 2 * t);
        o.position.lerpVectors(d.ini, d.fim, t);
        qg.setFromAxisAngle(ax, (1 - t) * d.giro);
        o.quaternion.copy(d.q).multiply(qg);
        o.scale.setScalar(t < 0.001 ? 0.0001 : 0.35 + 0.65 * t);
        o.updateMatrix();
        inst.setMatrixAt(i, o.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      return grudados;
    }
    const g = grupo(massa, inst);
    g.userData = { cobrir };
    return g;
  }

  /* ---------- luz ambiente: um miniestúdio com painéis ---------- */
  function estudio(renderer) {
    const s = new T.Scene();
    s.background = new T.Color('#5a5650');
    const painel = (w, h, i, x, y, z) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i * 0.96), side: T.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      s.add(m);
    };
    painel(7, 7, 5, 0, 8, 1);
    painel(3, 8, 5, -8, 2, 3);
    painel(2.5, 7, 3, 8, 1, 2);
    painel(6, 2, 2, 0, 2, 9);
    const gen = new T.PMREMGenerator(renderer);
    const tex = gen.fromScene(s, 0.03).texture;
    gen.dispose();
    return tex;
  }
  function luzes(cena, sombra = 1024) {
    const sol = new T.DirectionalLight('#fff4e2', 2.1);
    sol.position.set(-4, 8, 6);
    sol.castShadow = true;
    sol.shadow.mapSize.set(sombra, sombra);
    Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 26 });
    sol.shadow.radius = 5;
    sol.shadow.bias = -0.0006;
    sol.shadow.normalBias = 0.03;
    cena.add(sol, new T.HemisphereLight('#ffffff', '#c9a58c', 0.55));
  }

  return { trufaAberta, brigadeiroVivo, estudio, luzes };
})();
