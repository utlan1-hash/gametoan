import { mountGame, renderAnswerControl } from "./game-core.js";
import { playSfx } from "./sound.js";

mountGame({
  acceptedTypes: ["runner", "adventure"],
  onReady(session) {
    const $ = id => document.getElementById(id);
    const THREE = window.THREE;
    const canvas = $("runnerCanvas");
    const items = session.items;
    let gateIndex = 0;
    let paused = false;
    let laneIndex = 1;
    let targetX = 0;
    let jumpVelocity = 0;
    let jumpHeight = 0;
    let frameId = 0;
    let animationStarted = false;

    $("runnerProgress").textContent = "CỔNG 0 / " + items.length;
    $("runnerStatus").textContent = "🌟 Hành trình bắt đầu!";
    $("submitGame").hidden = true;

    if (!THREE) {
      $("runnerStatus").textContent = "Thiết bị chưa tải được 3D. Em vẫn có thể vượt các cổng câu hỏi ở chế độ dự phòng.";
      let fallbackIndex = 0;
      const openFallbackGate = () => {
        if (fallbackIndex >= items.length) {
          $("checkpoint").classList.add("hidden");
          $("runnerStatus").textContent = "🏁 Đã hoàn thành tất cả cổng tri thức!";
          $("runnerProgress").textContent = "CỔNG " + items.length + " / " + items.length;
          $("submitGame").hidden = false;
          return;
        }
        const question = items[fallbackIndex];
        playSfx("gate");
        $("checkpoint").classList.remove("hidden");
        $("checkpointNumber").textContent = "CỔNG " + (fallbackIndex + 1) + " / " + items.length;
        $("checkpointPoints").textContent = (question.points || 1) + " ĐIỂM";
        $("checkpointPrompt").textContent = question.prompt || "";
        $("continueRun").disabled = true;
        $("checkpointHint").textContent = "Trả lời câu hỏi để mở cổng tiếp theo.";
        renderAnswerControl($("checkpointAnswer"), question, session.responses[question.id], value => {
          session.saveAnswer(question.id, value);
          $("continueRun").disabled = !session.hasAnswer(question.id);
          $("checkpointHint").textContent = "✓ Đã lưu câu trả lời.";
        });
      };
      $("continueRun").addEventListener("click", () => {
        if (!session.hasAnswer(items[fallbackIndex].id)) return;
        playSfx("gateOpen");
        fallbackIndex += 1;
        $("runnerProgress").textContent = "CỔNG " + fallbackIndex + " / " + items.length;
        openFallbackGate();
      });
      $("moveLeft").disabled = true;
      $("moveRight").disabled = true;
      $("jump").disabled = true;
      openFallbackGate();
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x88cce8);
    scene.fog = new THREE.Fog(0x88cce8, 20, 95);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 160);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x52704e, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 2.0);
    sun.position.set(-7, 13, 8);
    sun.castShadow = true;
    scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.BoxGeometry(11, 0.7, items.length * 18 + 45),
      new THREE.MeshStandardMaterial({ color: 0x4e9a62, roughness: 1 })
    );
    ground.position.set(0, -0.55, -items.length * 9);
    ground.receiveShadow = true;
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.12, items.length * 18 + 40),
      new THREE.MeshStandardMaterial({ color: 0x687b9c, roughness: 0.9 })
    );
    road.position.set(0, -0.12, -items.length * 9);
    road.receiveShadow = true;
    scene.add(road);

    for (let i = 0; i < items.length * 3 + 8; i++) {
      const z = 4 - i * 6;
      for (const side of [-1, 1]) {
        const height = 2 + Math.random() * 4;
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.1, 7), new THREE.MeshStandardMaterial({ color: 0x765237 }));
        trunk.position.y = 0.55;
        const crown = new THREE.Mesh(new THREE.ConeGeometry(0.9 + Math.random() * 0.5, height, 7), new THREE.MeshStandardMaterial({ color: [0x39866b, 0x4a986f, 0x558bb0][i % 3] }));
        crown.position.y = height * 0.5 + 0.8;
        tree.add(trunk, crown);
        tree.position.set(side * (5 + Math.random() * 3), 0, z);
        tree.scale.setScalar(0.75 + Math.random() * 0.4);
        scene.add(tree);
      }
    }

    const runner = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.8, 5, 10), new THREE.MeshStandardMaterial({ color: 0x526ee9 }));
    body.position.y = 1.05;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.43, 18, 14), new THREE.MeshStandardMaterial({ color: 0xffd4a7 }));
    head.position.y = 1.95;
    head.castShadow = true;
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.64, 0.28), new THREE.MeshStandardMaterial({ color: 0xf2a64c }));
    pack.position.set(0, 1.05, 0.35);
    runner.add(body, head, pack);
    runner.position.set(0, 0, 4);
    scene.add(runner);

    const gates = [];
    const gateMaterial = new THREE.MeshStandardMaterial({ color: 0x72eee1, emissive: 0x1b736b, metalness: 0.25, roughness: 0.25 });
    items.forEach((_, index) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.14, 12, 48), gateMaterial.clone());
      ring.position.set(0, 2.3, -14 - index * 18);
      ring.castShadow = true;
      scene.add(ring);
      gates.push(ring);
      const postGeo = new THREE.BoxGeometry(0.22, 3.4, 0.22);
      [-2.2, 2.2].forEach(x => {
        const post = new THREE.Mesh(postGeo, new THREE.MeshStandardMaterial({ color: 0x8f9ed2 }));
        post.position.set(x, 1.55, ring.position.z);
        scene.add(post);
      });
    });

    const obstacles = [];
    for (let i = 0; i < items.length * 2; i++) {
      const obstacle = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.9, 0.8),
        new THREE.MeshStandardMaterial({ color: [0xd98c4d, 0x9b80dc, 0x4d9eaa][i % 3] })
      );
      obstacle.position.set([-2, 0, 2][i % 3], 0.42, -8 - i * 8);
      obstacle.castShadow = true;
      scene.add(obstacle);
      obstacles.push(obstacle);
    }

    function resize() {
      const width = canvas.clientWidth || 800;
      const height = canvas.clientHeight || 440;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    function moveLane(delta) {
      const previousLane = laneIndex;
      laneIndex = Math.max(0, Math.min(2, laneIndex + delta));
      targetX = [-2, 0, 2][laneIndex];
      if (laneIndex !== previousLane) playSfx("lane");
    }
    function jump() {
      if (jumpHeight <= 0.02 && !paused) {
        jumpVelocity = 0.23;
        playSfx("jump");
      }
    }
    $("moveLeft").addEventListener("click", () => moveLane(-1));
    $("moveRight").addEventListener("click", () => moveLane(1));
    $("jump").addEventListener("click", jump);
    const keyDown = event => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") moveLane(-1);
      if (event.code === "ArrowRight" || event.code === "KeyD") moveLane(1);
      if (event.code === "Space" || event.code === "ArrowUp") { event.preventDefault(); jump(); }
    };
    window.addEventListener("keydown", keyDown);

    function showGateQuestion() {
      const question = items[gateIndex];
      playSfx("gate");
      paused = true;
      $("runnerStatus").textContent = "🔓 Cổng tri thức " + (gateIndex + 1) + " đã mở!";
      $("checkpoint").classList.remove("hidden");
      $("checkpointNumber").textContent = "CỔNG " + (gateIndex + 1) + " / " + items.length;
      $("checkpointPoints").textContent = (question.points || 1) + " ĐIỂM";
      $("checkpointPrompt").textContent = question.prompt || "";
      $("checkpointHint").textContent = "Trả lời câu hỏi để mở cổng tiếp theo.";
      $("continueRun").disabled = true;
      $("checkpointAnswer").innerHTML = "";
      renderAnswerControl($("checkpointAnswer"), question, session.responses[question.id], value => {
        session.saveAnswer(question.id, value);
        $("continueRun").disabled = !session.hasAnswer(question.id);
        $("checkpointHint").textContent = "✓ Đã lưu câu trả lời. Em có thể tiếp tục.";
      });
      $("checkpoint").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    $("continueRun").addEventListener("click", () => {
      const question = items[gateIndex];
      if (!session.hasAnswer(question.id)) return;
      playSfx("gateOpen");
      gates[gateIndex].material.color.setHex(0x9bf2ad);
      gates[gateIndex].material.emissive.setHex(0x337b47);
      $("checkpoint").classList.add("hidden");
      gateIndex += 1;
      $("runnerProgress").textContent = "CỔNG " + gateIndex + " / " + items.length;
      if (gateIndex >= items.length) {
        paused = true;
        $("runnerStatus").textContent = "🏁 Đã về đích! Em hãy nộp hành trình.";
        $("submitGame").hidden = false;
      } else {
        paused = false;
        $("runnerStatus").textContent = "🏃 Tiếp tục chạy đến cổng tiếp theo!";
      }
    });

    function animate() {
      frameId = requestAnimationFrame(animate);
      if (!paused && gateIndex < items.length) {
        runner.position.z -= 0.045;
        runner.position.x += (targetX - runner.position.x) * 0.12;
        jumpVelocity -= 0.012;
        jumpHeight = Math.max(0, jumpHeight + jumpVelocity);
        if (jumpHeight === 0) jumpVelocity = 0;
        runner.position.y = jumpHeight;
        runner.rotation.z = (targetX - runner.position.x) * -0.025;
        gates.forEach(gate => { gate.rotation.z += 0.002; });
        obstacles.forEach(obstacle => { obstacle.rotation.y += 0.004; });
        const nextGate = gates[gateIndex];
        if (nextGate && runner.position.z <= nextGate.position.z + 0.8) {
          runner.position.z = nextGate.position.z + 0.8;
          showGateQuestion();
        }
      }
      camera.position.set(runner.position.x * 0.35, 5.3 + jumpHeight * 0.25, runner.position.z + 9);
      camera.lookAt(runner.position.x * 0.2, 1.5, runner.position.z - 8);
      renderer.render(scene, camera);
    }
    if (!animationStarted) { animationStarted = true; animate(); }

    const cleanupRunner = () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("edugh:game-submitted", cleanupRunner);
    };
    window.addEventListener("edugh:game-submitted", cleanupRunner, { once: true });
  }
});
