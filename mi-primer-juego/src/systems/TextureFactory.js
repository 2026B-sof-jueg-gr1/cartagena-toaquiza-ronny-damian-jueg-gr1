export class TextureFactory {
  static createBootTextures(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x041224, 1);
    g.fillRect(0, 0, 64, 64);
    g.generateTexture('bg_base', 64, 64);
    g.destroy();
  }

  static createGameTextures(scene) {
    // 1. Sprite Cenital de la Sonda Oceanográfica Nadir (64x44)
    const sub = scene.make.graphics({ x: 0, y: 0, add: false });

    // Hélice trasera y eje
    sub.fillStyle(0x64748b, 1);
    sub.fillRect(6, 19, 6, 6);
    sub.fillStyle(0x94a3b8, 1);
    sub.fillRect(2, 12, 4, 20);

    // Aletines estabilizadores traseros
    sub.fillStyle(0xb45309, 1);
    sub.fillTriangle(10, 22, 18, 6, 22, 22);
    sub.fillTriangle(10, 22, 18, 38, 22, 22);

    // Hidroplanos delanteros
    sub.fillStyle(0xd97706, 1);
    sub.fillRoundedRect(36, 4, 10, 36, 3);

    // Casco exterior de presión
    sub.fillStyle(0xca8a04, 1);
    sub.fillRoundedRect(10, 9, 50, 26, 13);

    // Casco principal amarillo investigación
    sub.fillStyle(0xfacc15, 1);
    sub.fillRoundedRect(13, 11, 45, 22, 11);

    // Franja científica naranja internacional
    sub.fillStyle(0xea580c, 1);
    sub.fillRect(20, 11, 5, 22);

    // Cúpula de observación frontal
    sub.fillStyle(0x0284c7, 1);
    sub.fillCircle(50, 22, 7);
    sub.fillStyle(0x7dd3fc, 1);
    sub.fillCircle(52, 20, 3);

    // Torreta central y sensor acústico
    sub.fillStyle(0xca8a04, 1);
    sub.fillRoundedRect(24, 15, 18, 14, 6);
    sub.fillStyle(0xfde047, 1);
    sub.fillRoundedRect(26, 16, 14, 12, 5);
    sub.fillStyle(0x475569, 1);
    sub.fillCircle(31, 22, 4);
    sub.fillStyle(0x38bdf8, 1);
    sub.fillCircle(36, 22, 2);

    // Focos halógenos delanteros
    sub.fillStyle(0xfef08a, 1);
    sub.fillCircle(57, 14, 2.5);
    sub.fillCircle(57, 30, 2.5);

    sub.generateTexture('sonda', 64, 44);
    sub.destroy();

    // 2. Formación Basáltica Irregulares / Chimenea Hidrotermal de Galápagos (56x56)
    const rock = scene.make.graphics({ x: 0, y: 0, add: false });
    const polyPoints = [
      { x: 28, y: 3 },
      { x: 46, y: 10 },
      { x: 53, y: 27 },
      { x: 45, y: 46 },
      { x: 27, y: 53 },
      { x: 10, y: 45 },
      { x: 4, y: 26 },
      { x: 12, y: 10 }
    ];
    // Sombra exterior de basalto oscuro
    rock.fillStyle(0x0b1628, 1);
    rock.fillPoints(polyPoints, true);
    rock.lineStyle(2.5, 0x1e3a5f, 1);
    rock.strokePoints(polyPoints, true);

    // Faceta interna elevada
    rock.fillStyle(0x16263e, 1);
    rock.fillCircle(27, 27, 15);

    // Fisura hidrotermal brillante (magma/mineral) y depósito sulfuroso cian
    rock.fillStyle(0xf97316, 0.75);
    rock.fillCircle(32, 30, 5);
    rock.fillStyle(0xfdba74, 0.9);
    rock.fillCircle(32, 30, 2);
    rock.fillStyle(0x2dd4bf, 0.65);
    rock.fillCircle(20, 21, 4);

    rock.generateTexture('roca', 56, 56);
    rock.destroy();

    // 3. Leviatán Abisal / Calamar Gigante Bioluminiscente (40x40, mirando a la derecha)
    const mob = scene.make.graphics({ x: 0, y: 0, add: false });
    // Tentáculos ondulados traseros (izquierda)
    mob.lineStyle(2.5, 0x7e22ce, 0.9);
    mob.lineBetween(2, 12, 14, 16);
    mob.lineBetween(1, 20, 14, 20);
    mob.lineBetween(2, 28, 14, 24);

    // Aletas laterales
    mob.fillStyle(0x4c1d95, 1);
    mob.fillTriangle(12, 20, 22, 5, 26, 20);
    mob.fillTriangle(12, 20, 22, 35, 26, 20);

    // Manto / Cabeza hidrodinámica
    mob.fillStyle(0x581c87, 1);
    mob.fillEllipse(24, 20, 24, 18);

    // Marcas bioluminiscentes turquesa en el dorso
    mob.fillStyle(0x2dd4bf, 0.85);
    mob.fillCircle(20, 20, 2.5);
    mob.fillCircle(25, 20, 2);

    // Ojos abisales carmesí
    mob.fillStyle(0xf43f5e, 1);
    mob.fillCircle(31, 14, 3);
    mob.fillCircle(31, 26, 3);

    mob.generateTexture('leviatan', 40, 40);
    mob.destroy();

    // 4. Burbuja submarina para propulsión y corrientes (12x12)
    const bubble = scene.make.graphics({ x: 0, y: 0, add: false });
    bubble.lineStyle(1.5, 0x7dd3fc, 0.85);
    bubble.strokeCircle(6, 6, 4.5);
    bubble.fillStyle(0xe0f2fe, 0.7);
    bubble.fillCircle(4.5, 4.5, 1.5);
    bubble.generateTexture('burbuja', 12, 12);
    bubble.destroy();

    // 5. Flora abisal decorativa: Gusanos tubícolas / Coral de Galápagos (32x32)
    const flora = scene.make.graphics({ x: 0, y: 0, add: false });
    flora.lineStyle(3, 0x0f766e, 0.8);
    flora.lineBetween(16, 28, 10, 12);
    flora.lineBetween(16, 28, 16, 8);
    flora.lineBetween(16, 28, 23, 13);
    // Puntas bioluminiscentes
    flora.fillStyle(0x2dd4bf, 0.9);
    flora.fillCircle(10, 11, 2.5);
    flora.fillCircle(16, 7, 3);
    flora.fillCircle(23, 12, 2.5);
    flora.generateTexture('flora_marina', 32, 32);
    flora.destroy();
  }
}