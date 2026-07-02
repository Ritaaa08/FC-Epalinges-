/* FC Epalinges — Hero 3D
   Ballon géodésique + anneaux orbitaux + particules aux couleurs du club.
   Dégradation élégante : sans WebGL, sans réseau ou avec prefers-reduced-motion,
   le hero garde sa photo et ses dégradés (le canvas reste simplement vide). */
(function () {
  "use strict";

  var canvas = document.getElementById("hero-canvas");
  if (!canvas) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Test WebGL rapide
  try {
    var test = document.createElement("canvas");
    var gl = test.getContext("webgl2") || test.getContext("webgl");
    if (!gl) return;
  } catch (e) { return; }

  import("https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js")
    .then(init)
    .catch(function () { /* hors-ligne : fallback photo */ });

  function init(THREE) {
    var hero = canvas.closest(".hero");
    var W = hero.clientWidth, H = hero.clientHeight;

    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, W / H, .1, 60);
    camera.position.set(0, 0, 7.5);

    // Groupe principal (décalé à droite sur desktop)
    var group = new THREE.Group();
    scene.add(group);

    /* --- Ballon de football classique (procédural) ---
       Les 12 sommets d'un icosaèdre sont les centres des pentagones noirs
       d'un ballon traditionnel : on colore les faces proches de ces sommets. */
    function buildFootballGeometry() {
      var geo = new THREE.IcosahedronGeometry(1.35, 2);
      var base = new THREE.IcosahedronGeometry(1, 0);
      var bp = base.getAttribute("position");
      var centers = [], seen = {};
      for (var i = 0; i < bp.count; i++) {
        var v = new THREE.Vector3().fromBufferAttribute(bp, i).normalize();
        var key = v.x.toFixed(3) + "," + v.y.toFixed(3) + "," + v.z.toFixed(3);
        if (!seen[key]) { seen[key] = true; centers.push(v); }
      }
      base.dispose();

      var pos = geo.getAttribute("position");
      var colors = new Float32Array(pos.count * 3);
      var blanc = [0.972, 0.968, 0.955], noir = [0.075, 0.075, 0.085];
      var A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
      var centroid = new THREE.Vector3();
      for (var f = 0; f < pos.count; f += 3) {
        A.fromBufferAttribute(pos, f);
        B.fromBufferAttribute(pos, f + 1);
        C.fromBufferAttribute(pos, f + 2);
        centroid.copy(A).add(B).add(C).normalize();
        var min = Infinity;
        for (var j = 0; j < centers.length; j++) {
          var d = centroid.angleTo(centers[j]);
          if (d < min) min = d;
        }
        var col = min < 0.36 ? noir : blanc;
        for (var k = 0; k < 3; k++) {
          colors[(f + k) * 3] = col[0];
          colors[(f + k) * 3 + 1] = col[1];
          colors[(f + k) * 3 + 2] = col[2];
        }
      }
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      return geo;
    }

    var ball = new THREE.Mesh(
      buildFootballGeometry(),
      new THREE.MeshStandardMaterial({
        vertexColors: true, flatShading: true, roughness: .42, metalness: .05
      })
    );
    group.add(ball);

    /* --- Anneaux orbitaux (rouge + vert) --- */
    var ringRouge = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, .016, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0xe62e4d, transparent: true, opacity: .75 })
    );
    ringRouge.rotation.x = Math.PI / 2.4;
    group.add(ringRouge);

    var ringVert = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, .01, 8, 120),
      new THREE.MeshBasicMaterial({ color: 0x37b573, transparent: true, opacity: .5 })
    );
    ringVert.rotation.x = Math.PI / 1.9;
    ringVert.rotation.y = .5;
    group.add(ringVert);

    // Petites sphères satellites sur les anneaux
    var satRouge = new THREE.Mesh(
      new THREE.SphereGeometry(.055, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xe62e4d })
    );
    ringRouge.add(satRouge);
    var satVert = new THREE.Mesh(
      new THREE.SphereGeometry(.045, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x37b573 })
    );
    ringVert.add(satVert);

    /* --- Particules --- */
    var N = 320;
    var pos = new Float32Array(N * 3);
    var col = new Float32Array(N * 3);
    var palette = [
      [0.902, 0.180, 0.302], // rouge
      [0.216, 0.710, 0.451], // vert
      [0.980, 0.976, 0.965], // blanc
      [0.980, 0.976, 0.965]
    ];
    for (var i = 0; i < N; i++) {
      var r = 3.2 + Math.random() * 5.5;
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * .6;
      pos[i * 3 + 2] = r * Math.cos(phi) * .5 - 1;
      var c = palette[(Math.random() * palette.length) | 0];
      col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    var points = new THREE.Points(pGeo, new THREE.PointsMaterial({
      size: .035, vertexColors: true, transparent: true, opacity: .8, depthWrite: false
    }));
    scene.add(points);

    /* --- Lumières --- */
    scene.add(new THREE.AmbientLight(0xffffff, .75));
    var key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(4, 5, 6);
    scene.add(key);
    var rougeLight = new THREE.PointLight(0xc8102e, 14, 14);
    rougeLight.position.set(-4, -2, 3);
    scene.add(rougeLight);
    var vertLight = new THREE.PointLight(0x1b6e41, 10, 14);
    vertLight.position.set(4, 3, -2);
    scene.add(vertLight);

    /* --- Position responsive --- */
    function layout() {
      W = hero.clientWidth; H = hero.clientHeight;
      renderer.setSize(W, H);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      if (W > 1024) { group.position.set(2.6, 0, 0); group.scale.setScalar(1); points.position.x = 1.5; }
      else if (W > 700) { group.position.set(1.9, .4, -.8); group.scale.setScalar(.85); points.position.x = 1; }
      else { group.position.set(0, 1.75, -2.2); group.scale.setScalar(.62); points.position.x = 0; }
    }
    layout();
    window.addEventListener("resize", layout);

    /* --- Souris (parallaxe doux) --- */
    var mx = 0, my = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientX / window.innerWidth - .5) * 2;
      ty = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });

    /* --- Pause hors écran / onglet caché --- */
    var running = true, inView = true;
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
      }).observe(hero);
    }

    var clock = new THREE.Clock();
    (function tick() {
      requestAnimationFrame(tick);
      if (!running || !inView) return;
      var t = clock.getElapsedTime();

      mx += (tx - mx) * .04;
      my += (ty - my) * .04;

      ball.rotation.y = t * .38 + mx * .5;
      ball.rotation.x = Math.sin(t * .3) * .14 + my * .3;
      ball.rotation.z = Math.sin(t * .18) * .06;
      group.position.y += Math.sin(t * .8) * .0012;

      ringRouge.rotation.z = t * .16;
      ringVert.rotation.z = -t * .11;
      satRouge.position.set(Math.cos(t * .9) * 2.15, Math.sin(t * .9) * 2.15, 0);
      satVert.position.set(Math.cos(-t * .6 + 2) * 2.65, Math.sin(-t * .6 + 2) * 2.65, 0);

      points.rotation.y = t * .02 + mx * .04;

      camera.position.x = mx * .35;
      camera.position.y = -my * .25;
      camera.lookAt(group.position.x * .55, 0, 0);

      renderer.render(scene, camera);
    })();
  }
})();
