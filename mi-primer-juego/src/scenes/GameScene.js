import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  SPEED_TRENCH,
  SPEED_SILT,
  PATH_POINTS,
  ENEMY_WAYPOINTS
} from '../core/Constants.js';
import { sfx } from '../core/Audio.js';
import { Player } from '../entities/Player.js';
import { Leviathan } from '../entities/Leviathan.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // 1. LECHO MARINO ABISAL (Azul profundo océanico en lugar de verde)
    const mapGfx = this.add.graphics();
    mapGfx.fillStyle(0x041224, 1);
    mapGfx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Ondulaciones de arena volcánica y curvas batimétricas en el fondo marino
    const bgRng = new Phaser.Math.RandomDataGenerator(['galapagos-seabed']);
    mapGfx.lineStyle(2, 0x09203a, 0.75);
    for (let y = 80; y < WORLD_HEIGHT; y += 110) {
      mapGfx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 80) {
        const waveY = y + Math.sin(x * 0.008 + y * 0.01) * 18;
        if (x === 0) mapGfx.moveTo(x, waveY);
        else mapGfx.lineTo(x, waveY);
      }
      mapGfx.strokePath();
    }

    // 2. CORRIENTE SUBMARINA DE CROMWELL (Capas de agua translúcida y líneas de flujo)
    const vectorPoints = PATH_POINTS.map((p) => new Phaser.Math.Vector2(p.x, p.y));
    this.spline = new Phaser.Curves.Spline(vectorPoints);
    this.curveSamples = this.spline.getSpacedPoints(240);

    // Halo exterior suave de la corriente
    mapGfx.lineStyle(320, 0x072948, 0.65);
    this.spline.draw(mapGfx, 140);

    // Canal principal de agua rápida
    mapGfx.lineStyle(260, 0x0b3b60, 0.78);
    this.spline.draw(mapGfx, 140);

    // Núcleo turquesa de máxima velocidad
    mapGfx.lineStyle(150, 0x0e537d, 0.45);
    this.spline.draw(mapGfx, 140);

    // Estelas orgánicas de corriente submarina (reemplaza los puntos de carretera)
    for (let i = 0; i < this.curveSamples.length - 4; i += 5) {
      const p1 = this.curveSamples[i];
      const p2 = this.curveSamples[i + 3];
      const offset = Math.sin(i * 0.4) * 55;
      mapGfx.lineStyle(2.5, 0x38bdf8, 0.35);
      mapGfx.lineBetween(p1.x + offset, p1.y, p2.x + offset, p2.y);

      mapGfx.lineStyle(1.5, 0x7dd3fc, 0.25);
      mapGfx.lineBetween(p1.x - offset * 0.7, p1.y + 10, p2.x - offset * 0.7, p2.y + 10);
    }

    // Partículas animadas que fluyen dentro de la Corriente de Cromwell
    this.currentStreams = [];
    for (let i = 0; i < 65; i++) {
      const progress = Math.random();
      const lateralOffset = (Math.random() - 0.5) * 200;
      const pt = this.spline.getPoint(progress);
      const streak = this.add.rectangle(pt.x + lateralOffset, pt.y, 3, 18, 0x7dd3fc, 0.42).setDepth(2);
      this.currentStreams.push({
        sprite: streak,
        progress,
        lateralOffset,
        speed: 0.00035 + Math.random() * 0.00025
      });
    }

    // 3. FLORA MARINA DECORATIVA DE GALÁPAGOS (Gusanos tubícolas / Corales bioluminiscentes)
    for (let i = 0; i < 70; i++) {
      const fx = bgRng.between(60, WORLD_WIDTH - 60);
      const fy = bgRng.between(260, WORLD_HEIGHT - 260);
      if (!this.isInsideChannel(fx, fy, 150)) {
        this.add.image(fx, fy, 'flora_marina')
          .setScale(bgRng.realInRange(0.75, 1.35))
          .setAlpha(0.7)
          .setDepth(2);
      }
    }

    // 4. BALIZAS OCEANOGRÁFICAS: SALIDA (Fernandina) y META (Rift Galápagos)
    this.add.rectangle(800, 170, 340, 56, 0x0d9488, 0.9).setStrokeStyle(3, 0x5eead4).setDepth(3);
    this.add.text(800, 170, 'SALIDA: FERNANDINA', {
      fontFamily: 'monospace',
      fontSize: '21px',
      fontStyle: 'bold',
      color: '#f0fdfa'
    }).setOrigin(0.5).setDepth(4);

    this.add.rectangle(800, 4350, 360, 64, 0x0284c7, 0.92).setStrokeStyle(4, 0xbae6fd).setDepth(3);
    this.add.text(800, 4350, 'META: RIFT GALÁPAGOS', {
      fontFamily: 'monospace',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5).setDepth(4);

    this.goalZone = this.add.zone(800, 4420, 320, 90);
    this.physics.world.enable(this.goalZone, Phaser.Physics.Arcade.STATIC_BODY);

    // 5. CHIMENEAS BASÁLTICAS POSICIONADAS DE FORMA PROCEDURAL
    this.rocks = this.physics.add.staticGroup();
    const rng = new Phaser.Math.RandomDataGenerator(['sonda-nadir-galapagos']);
    for (let i = 0; i < 95; i++) {
      const rx = rng.between(70, WORLD_WIDTH - 70);
      const ry = rng.between(320, WORLD_HEIGHT - 280);
      if (!this.isInsideChannel(rx, ry, 185)) {
        const rock = this.rocks.create(rx, ry, 'roca');
        rock.setCircle(22, 6, 6);
        rock.setAngle(rng.between(0, 360));
        rock.setDepth(5);
      }
    }

    // 6. ENTIDADES: Sonda Nadir, Burbujas y Leviatanes Abisales
    this.player = new Player(this, 800, 250);
    this.isFinished = false;

    // Estela de burbujas de la hélice del submarino
    this.bubbleEmitter = this.add.particles(0, 0, 'burbuja', {
      speed: { min: 15, max: 50 },
      angle: { min: 250, max: 290 },
      scale: { start: 0.85, end: 0.15 },
      alpha: { start: 0.75, end: 0 },
      lifespan: 950,
      frequency: 85,
      follow: this.player
    }).setDepth(9);

    // Nieve marina / Plancton flotando en todo el océano
    this.add.particles(0, 0, 'burbuja', {
      x: { min: 0, max: WORLD_WIDTH },
      y: { min: 0, max: WORLD_HEIGHT },
      speedY: { min: -12, max: -4 },
      speedX: { min: -6, max: 6 },
      scale: { min: 0.2, max: 0.45 },
      alpha: { start: 0.35, end: 0 },
      lifespan: 5000,
      frequency: 110
    }).setDepth(12);

    this.enemies = this.physics.add.group();
    ENEMY_WAYPOINTS.forEach((wp) => {
      const mob = new Leviathan(this, wp.x1, wp.y, wp.x1, wp.x2);
      this.enemies.add(mob);
    });

    this.physics.add.collider(this.player, this.rocks);
    this.physics.add.overlap(this.player, this.enemies, this.handleEnemyContact, null, this);
    this.physics.add.overlap(this.player, this.goalZone, this.reachGoal, null, this);

    // 7. CÁMARA CON SEGUIMIENTO SUAVE
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // 8. OSCURIDAD ABISAL DINÁMICA Y CONO DE LUZ HALÓGENO
    if (this.textures.exists('darknessMap')) {
      this.textures.remove('darknessMap');
    }
    this.darknessCanvas = this.textures.createCanvas('darknessMap', SCREEN_WIDTH, SCREEN_HEIGHT);
    this.add.image(0, 0, 'darknessMap')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(30);

    this.sonarActiveUntil = 0;
    this.sonarCooldownUntil = 0;

    // 9. CONTROLES Y HUD
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      sonar: Phaser.Input.Keyboard.KeyCodes.SPACE
    });

    this.touchState = { up: false, down: false, left: false, right: false };
    this.createHUD();

    this.input.keyboard.on('keydown-R', () => this.scene.restart());
    this.input.keyboard.on('keydown-M', () => sfx.toggleMute());

    this.startTime = this.time.now;
  }

  isInsideChannel(x, y, threshold = 130) {
    for (let i = 0; i < this.curveSamples.length; i++) {
      const pt = this.curveSamples[i];
      if (Phaser.Math.Distance.Between(x, y, pt.x, pt.y) <= threshold) {
        return true;
      }
    }
    return false;
  }

  triggerVisualSonarWave() {
    const wave = this.add.circle(this.player.x, this.player.y, 20, 0x38bdf8, 0)
      .setStrokeStyle(3, 0x38bdf8, 0.9)
      .setDepth(28);

    this.tweens.add({
      targets: wave,
      radius: 650,
      alpha: 0,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        wave.setStrokeStyle(3, 0x38bdf8, Math.max(0, 1 - wave.radius / 650));
      },
      onComplete: () => wave.destroy()
    });
  }

  createHUD() {
    this.add.text(SCREEN_WIDTH / 2, 26, 'GALÁPAGOS - USA WASD | [ESPACIO] SONAR', {
      fontFamily: 'monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#e2e8f0',
      backgroundColor: '#061529cc',
      padding: { x: 12, y: 6 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(40);

    this.add.rectangle(910, 34, 170, 44, 0x061529, 0.9)
      .setStrokeStyle(2, 0x38bdf8)
      .setScrollFactor(0)
      .setDepth(40);

    this.timerText = this.add.text(910, 34, '00:00:00', {
      fontFamily: 'monospace',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(41);

    this.statusText = this.add.text(24, 20, 'CASCO: 100% | CROMWELL: 320 px/s', {
      fontFamily: 'monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#38bdf8',
      backgroundColor: '#061529cc',
      padding: { x: 10, y: 6 }
    }).setScrollFactor(0).setDepth(40);

    const baseX = 880;
    const baseY = 640;
    const btnSpec = [
      { dir: 'up', x: baseX, y: baseY - 58, label: '▲' },
      { dir: 'left', x: baseX - 58, y: baseY, label: '◀' },
      { dir: 'down', x: baseX, y: baseY, label: '▼' },
      { dir: 'right', x: baseX + 58, y: baseY, label: '▶' }
    ];

    btnSpec.forEach((b) => {
      const rect = this.add.rectangle(b.x, b.y, 50, 50, 0x0f2942, 0.8)
        .setStrokeStyle(2, 0x38bdf8)
        .setScrollFactor(0)
        .setDepth(40)
        .setInteractive();

      this.add.text(b.x, b.y, b.label, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#ffffff'
      }).setOrigin(0.5).setScrollFactor(0).setDepth(41);

      rect.on('pointerdown', () => { this.touchState[b.dir] = true; rect.setFillStyle(0x38bdf8, 0.9); });
      rect.on('pointerup', () => { this.touchState[b.dir] = false; rect.setFillStyle(0x0f2942, 0.8); });
      rect.on('pointerout', () => { this.touchState[b.dir] = false; rect.setFillStyle(0x0f2942, 0.8); });
    });
  }

  handleEnemyContact() {
    if (this.isFinished) return;
    if (this.player.takeDamage(25, this.time.now)) {
      sfx.playHit();
      this.cameras.main.shake(220, 0.012);

      if (this.player.hull <= 0) {
        this.isFinished = true;
        this.player.setVelocity(0, 0);
        this.scene.start('EndScene', {
          victory: false,
          timeFormatted: this.formatElapsedTime(this.time.now - this.startTime),
          hull: 0
        });
      }
    }
  }

  reachGoal() {
    if (this.isFinished) return;
    this.isFinished = true;
    this.player.setVelocity(0, 0);
    sfx.playWin();

    this.scene.start('EndScene', {
      victory: true,
      timeFormatted: this.formatElapsedTime(this.time.now - this.startTime),
      hull: this.player.hull
    });
  }

  formatElapsedTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    const centiseconds = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
    return `${minutes}:${seconds}:${centiseconds}`;
  }

  update(time, delta) {
    if (this.isFinished) return;

    this.timerText.setText(this.formatElapsedTime(time - this.startTime));

    // Animar partículas de flujo dentro de la Corriente de Cromwell
    for (let i = 0; i < this.currentStreams.length; i++) {
      const st = this.currentStreams[i];
      st.progress += st.speed * delta;
      if (st.progress > 1) st.progress -= 1;
      const pt = this.spline.getPoint(st.progress);
      const tangent = this.spline.getTangent(st.progress);
      st.sprite.setPosition(pt.x + st.lateralOffset, pt.y);
      st.sprite.setRotation(Math.atan2(tangent.y, tangent.x) + Math.PI / 2);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.sonar) && time > this.sonarCooldownUntil) {
      this.sonarActiveUntil = time + 2200;
      this.sonarCooldownUntil = time + 3500;
      sfx.playPing();
      this.triggerVisualSonarWave();

      this.enemies.children.iterate((mob) => {
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, mob.x, mob.y) < 650) {
          mob.alertUntil = time + 4000;
        }
      });
    }

    const onChannel = this.isInsideChannel(this.player.x, this.player.y, 130);
    const currentMaxSpeed = onChannel ? SPEED_TRENCH : SPEED_SILT;

    this.statusText.setText(
      `CASCO: ${this.player.hull}% | ${onChannel ? 'CROMWELL: 320 px/s' : 'SEDIMENTO: 140 px/s (<160)'}`
    );

    const inputState = {
      left: this.cursors.left.isDown || this.keys.left.isDown || this.touchState.left,
      right: this.cursors.right.isDown || this.keys.right.isDown || this.touchState.right,
      up: this.cursors.up.isDown || this.keys.up.isDown || this.touchState.up,
      down: this.cursors.down.isDown || this.keys.down.isDown || this.touchState.down
    };

    this.player.handleMovement(inputState, currentMaxSpeed, time);

    // Emitir más burbujas cuando la sonda acelera
    const moving = inputState.left || inputState.right || inputState.up || inputState.down;
    this.bubbleEmitter.emitting = moving;

    this.enemies.children.iterate((mob) => mob.updateAI(this.player, time));

    this.updateDarknessLayer(time);
  }

  updateDarknessLayer(time) {
    const ctx = this.darknessCanvas.getContext();
    const cam = this.cameras.main;
    const subX = this.player.x - cam.scrollX;
    const subY = this.player.y - cam.scrollY;

    ctx.globalCompositeOperation = 'source-over';
    const isSonar = time < this.sonarActiveUntil;
    // Azul abisal muy oscuro en lugar de negro plano
    ctx.fillStyle = isSonar ? 'rgba(4, 24, 48, 0.38)' : 'rgba(2, 9, 22, 0.91)';
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    ctx.globalCompositeOperation = 'destination-out';

    // Aura alrededor de la sonda
    const aura = ctx.createRadialGradient(subX, subY, 15, subX, subY, 125);
    aura.addColorStop(0, 'rgba(0,0,0,1)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(subX, subY, 125, 0, Math.PI * 2);
    ctx.fill();

    // Cono de luz frontal
    const angle = this.player.rotation;
    const spread = 0.48;
    const length = 350;
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.beginPath();
    ctx.moveTo(subX, subY);
    ctx.arc(subX, subY, length, angle - spread, angle + spread);
    ctx.closePath();
    ctx.fill();

    // Tinte acuático suave sobre el haz de luz
    ctx.globalCompositeOperation = 'source-over';
    const beamTint = ctx.createRadialGradient(subX, subY, 20, subX, subY, length);
    beamTint.addColorStop(0, 'rgba(125, 211, 252, 0.16)');
    beamTint.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = beamTint;
    ctx.beginPath();
    ctx.moveTo(subX, subY);
    ctx.arc(subX, subY, length, angle - spread, angle + spread);
    ctx.closePath();
    ctx.fill();

    this.darknessCanvas.refresh();
  }
}