export class TextureFactory {
  static createBootTextures(scene) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(0x040a14, 1);
    g.fillRect(0, 0, 64, 64);
    g.generateTexture('bg_base', 64, 64);
    g.destroy();
  }

  static createGameTextures(scene) {
    // 1. Sprite Cenital de la Sonda Oceanográfica Nadir (Galápagos)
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

    // Franja científica naranja internacional en el casco
    sub.fillStyle(0xea580c, 1);
    sub.fillRect(20, 11, 5, 22);

    // Cúpula de observación frontal en la proa
    sub.fillStyle(0x0284c7, 1);
    sub.fillCircle(50, 22, 7);
    sub.fillStyle(0x38bdf8, 1);
    sub.fillCircle(52, 20, 3);

    // Torreta central y antena acústica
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

    // 2. Chimenea Volcánica / Basalto del Rift de Galápagos (56x56)
    const rock = scene.make.graphics({ x: 0, y: 0, add: false });
    rock.fillStyle(0x0f172a, 1);
    rock.fillCircle(28, 28, 26);
    rock.lineStyle(3, 0x334155, 1);
    rock.strokeCircle(28, 28, 25);
    // Vetas hidrotermales cálidas y minerales turquesa
    rock.fillStyle(0xf97316, 0.45);
    rock.fillCircle(33, 31, 7);
    rock.fillStyle(0x14b8a6, 0.65);
    rock.fillCircle(21, 21, 5);
    rock.generateTexture('roca', 56, 56);
    rock.destroy();

    // 3. Leviatán Abisal de Galápagos (40x40, apuntando a la derecha)
    const mob = scene.make.graphics({ x: 0, y: 0, add: false });
    // Aletas laterales y cola
    mob.fillStyle(0x3b0764, 1);
    mob.fillTriangle(4, 20, 16, 6, 18, 20);
    mob.fillTriangle(4, 20, 16, 34, 18, 20);
    // Cuerpo principal
    mob.fillStyle(0x581c87, 1);
    mob.fillCircle(21, 20, 15);
    // Ojos bioluminiscentes carmesí
    mob.fillStyle(0xf43f5e, 1);
    mob.fillCircle(27, 14, 3.5);
    mob.fillCircle(27, 26, 3.5);
    // Señuelo acústico frontal cian
    mob.lineStyle(2, 0x2dd4bf, 0.8);
    mob.lineBetween(32, 20, 38, 20);
    mob.fillStyle(0x2dd4bf, 1);
    mob.fillCircle(37, 20, 3);
    mob.generateTexture('leviatan', 40, 40);
    mob.destroy();
  }
}