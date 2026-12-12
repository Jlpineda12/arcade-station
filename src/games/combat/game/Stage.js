// Retro Combat Arena Stage Background & Ground Physics

export class Stage {
  constructor(width = 560, height = 420) {
    this.width = width;
    this.height = height;
    this.groundY = 350;
    this.lanternSwing = 0;
  }

  update() {
    this.lanternSwing = Math.sin(Date.now() * 0.003) * 3;
  }

  draw(ctx) {
    const { width, height, groundY } = this;
    ctx.save();

    // 1. Sky Gradient (Deep plum into dark violet matching arcade monitor)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, '#141310');
    skyGrad.addColorStop(0.6, '#24211c');
    skyGrad.addColorStop(1, '#8f4a62');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, groundY);

    // 2. Distant Moon / Sun in the sky
    ctx.fillStyle = 'rgba(240, 168, 28, 0.2)';
    ctx.beginPath();
    ctx.arc(width / 2, 90, 55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f0a81c';
    ctx.beginPath();
    ctx.arc(width / 2, 90, 40, 0, Math.PI * 2);
    ctx.fill();

    // 3. Distant Dojo / Cyber City Silhouette
    ctx.fillStyle = '#141310';
    // Center temple roof
    ctx.beginPath();
    ctx.moveTo(width / 2 - 120, 260);
    ctx.lineTo(width / 2, 210);
    ctx.lineTo(width / 2 + 120, 260);
    ctx.fill();

    ctx.fillRect(width / 2 - 90, 260, 180, 90);

    // Distant side buildings
    ctx.fillRect(20, 230, 80, 120);
    ctx.fillRect(width - 100, 220, 80, 130);

    // Glowing amber windows
    ctx.fillStyle = 'rgba(240, 168, 28, 0.4)';
    ctx.fillRect(35, 250, 12, 16);
    ctx.fillRect(60, 250, 12, 16);
    ctx.fillRect(width - 85, 240, 12, 16);
    ctx.fillRect(width - 60, 240, 12, 16);

    // 4. Dojo Battle Floor with Wooden Texture
    const floorGrad = ctx.createLinearGradient(0, groundY, 0, height);
    floorGrad.addColorStop(0, '#24211c');
    floorGrad.addColorStop(1, '#141310');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, groundY, width, height - groundY);

    // Floorboard lines
    ctx.strokeStyle = '#141310';
    ctx.lineWidth = 2;
    for (let y = groundY; y < height; y += 18) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // 5. Hanging Traditional Lanterns (left and right)
    this.drawLantern(ctx, 45, 130, this.lanternSwing);
    this.drawLantern(ctx, width - 45, 130, -this.lanternSwing);

    ctx.restore();
  }

  drawLantern(ctx, x, y, swing) {
    ctx.save();
    ctx.translate(x, 0);

    // Cord
    ctx.strokeStyle = '#141310';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(swing, y);
    ctx.stroke();

    // Lantern Body
    ctx.translate(swing, y);
    ctx.fillStyle = '#d9482b';
    ctx.shadowColor = 'rgba(217, 72, 43, 0.6)';
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.ellipse(0, 14, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Top & Bottom caps
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#141310';
    ctx.fillRect(-8, -2, 16, 4);
    ctx.fillRect(-8, 28, 16, 4);

    ctx.restore();
  }
}
