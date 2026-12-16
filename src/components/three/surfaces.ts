import { CanvasTexture, SRGBColorSpace } from "three";

type Brush = CanvasRenderingContext2D;

export function surface(width: number, height: number, paint: (ctx: Brush) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext("2d")!);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function plate(ctx: Brush, x: number, y: number, w: number, h: number,
  r: number, fill: string | CanvasGradient, line?: string) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke(); }
}

function screw(ctx: Brush, x: number, y: number) {
  plate(ctx, x - 10, y - 10, 20, 20, 10, "#08090b", "#55575b");
  plate(ctx, x - 6, y - 6, 12, 12, 6, "#38393a");
  plate(ctx, x - 4, y - 2, 8, 4, 1, "#090a0c");
}

function led(ctx: Brush, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.shadowColor = "#ff4d00";
  ctx.shadowBlur = 30;
  plate(ctx, x, y, w, h, 4, "#ff5400");
  ctx.shadowBlur = 12;
  plate(ctx, x, y + h * .12, w, h * .76, 3, "#ffab48", "#ff6900");
  ctx.restore();
}

// Baked-in fine details stay crisp without hundreds of tiny 3D meshes.
export function fascia(side = false) {
  return surface(1024, 144, (ctx) => {
    const metal = ctx.createLinearGradient(0, 0, 150, 230);
    metal.addColorStop(0, side ? "#24252a" : "#484a4e");
    metal.addColorStop(.55, side ? "#141519" : "#27282c");
    metal.addColorStop(1, side ? "#08090c" : "#16171b");
    plate(ctx, 0, 0, 1024, 144, 0, metal);
    screw(ctx, 27, 37);
    screw(ctx, 997, 106);
    if (side) {
      for (let bank = 0; bank < 3; bank++) {
        const x = 57 + bank * 306;
        plate(ctx, x, 15, 292, 115, 7, "#121316", "#353638");
        for (let i = 0; i < 19; i++) {
          plate(ctx, x + 12 + i * 14, 25, 8, 93, 3, "#030405", "#292a2e");
        }
        led(ctx, x + 213, 108, 54, 6);
      }
    } else {
      // Recessed drive bays and a status panel.
      for (let i = 0; i < 4; i++) {
        const x = 62 + 171 * i;
        plate(ctx, x, 10, 163, 124, 8, "#08090b", "#43444a");
        plate(ctx, x + 6, 17, 151, 106, 5, metal, "#46474d");
        plate(ctx, x + 12, 21, 22, 96, 4, "#0c0d0f");
        led(ctx, x + 18, 32, 9, 32);
        plate(ctx, x + 18, 76, 9, 28, 3, "#4c4e54");
        for (let j = 0; j < 7; j++) {
          for (let k = 0; k < 6; k++) {
            plate(ctx, x + 44 + j * 15 + (k % 2) * 5, 26 + 15 * k, 10, 10, 4, "#050608");
          }
        }
      }
      plate(ctx, 768, 14, 195, 112, 8, "#0d0e11", "#404248");
      for (let i = 0; i < 5; i++) {
        const x = 786 + i * 20;
        if (i !== 3) led(ctx, x, 38, 11, 12);
        else plate(ctx, x, 38, 11, 12, 3, "#3d3e40");
        plate(ctx, x, 68, 10, 33, 2, "#2a2d32");
      }
      plate(ctx, 897, 44, 48, 48, 24, "#1b1d21", "#5c5d61");
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ff9347";
      ctx.beginPath(); ctx.arc(921, 68, 14, -1, 4.14); ctx.stroke();
      led(ctx, 919, 48, 4, 19);
    }
  });
}

export function lid(top: boolean) {
  return surface(1024, 1024, (ctx) => {
    const metal = ctx.createLinearGradient(0, 0, 900, 1050);
    metal.addColorStop(0, "#64676d");
    metal.addColorStop(.33, "#37393e");
    metal.addColorStop(.65, "#26272b");
    metal.addColorStop(1, "#16171c");
    plate(ctx, 0, 0, 1024, 1024, 0, metal);
    plate(ctx, 18, 18, 988, 988, 32, "#101116", "#6a6a6b");
    plate(ctx, 25, 25, 974, 974, 26, metal, "#060709");
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(512, 512);
      ctx.rotate(i * Math.PI / 2);
      screw(ctx, -450, -450);
      for (let j = 0; j < 12; j++) {
        const x = -380 + j * 61;
        const y = -165 - (j % 4) * 17;
        ctx.strokeStyle = j % 4 === 0 ? "#92929880" : "#0505099c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, -400 + (j % 3) * 24);
        ctx.lineTo(x, y - 100);
        ctx.lineTo(x + (x < 0 ? 80 : -80), y - 20);
        ctx.lineTo(x + (x < 0 ? 80 : -80), y + 24);
        ctx.stroke();
        plate(ctx, x - 4, -404 + (j % 3) * 24, 8, 8, 4, "#757679");
      }
      if (i % 2 === 0) {
        plate(ctx, -326, -475, 652, 87, 6, "#131519", "#636365");
        for (let j = 0; j < 40; j++) {
          plate(ctx, -318 + j * 16, -467, 9, 69, 4, "#06070a", "#464648");
        }
      } else {
        led(ctx, -310, -478, 84, 7);
        led(ctx, 226, -478, 84, 7);
      }
      ctx.restore();
    }
    if (top) {
      plate(ctx, 287, 287, 450, 450, 26, "#0a0b0f", "#66686d");
      plate(ctx, 297, 297, 430, 430, 19, metal, "#18191c");
      plate(ctx, 313, 313, 398, 398, 14, "#13141944", "#606064");
      ctx.translate(512, 512);
      ctx.scale(4.9, 6);
      ctx.translate(-28, -18);
      ctx.fillStyle = "#ff761a";
      ctx.shadowBlur = 18;
      ctx.shadowColor = "#ff5f0099";
      ctx.fill(new Path2D("M0 36 19 0h8l4 36h-8l-2-24L9 36z M32 14 46 0h10L38 18l15 18H42L32 23z"));
    } else {
      const warm = ctx.createRadialGradient(512, 512, 0, 512, 512, 675);
      warm.addColorStop(0, "#fffbd4");
      warm.addColorStop(.45, "#ffa437");
      warm.addColorStop(.72, "#ff4f00e8");
      warm.addColorStop(.92, "#ad290075");
      warm.addColorStop(1, "#ff450010");
      plate(ctx, 0, 0, 1024, 1024, 0, warm);
    }
  });
}

export function bloom() {
  return surface(128, 128, (ctx) => {
    const light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    light.addColorStop(0, "#fffacc");
    light.addColorStop(.07, "#ffab3c");
    light.addColorStop(.21, "#ff5c00ac");
    light.addColorStop(.5, "#ff480033");
    light.addColorStop(1, "#ff480000");
    plate(ctx, 0, 0, 128, 128, 0, light);
  });
}
