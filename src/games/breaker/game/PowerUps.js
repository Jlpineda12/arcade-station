// Falling Power-Up Capsule Entities

export const POWERUP_TYPES = {
  WIDE: { id: 'W', name: 'WIDE PADDLE', color: '#a9d3b8', textColor: '#24211c' },
  MULTI: { id: 'M', name: 'MULTI-BALL', color: '#f0a81c', textColor: '#24211c' },
  LASER: { id: 'L', name: 'LASER CANNONS', color: '#d9482b', textColor: '#efeae0' },
  SLOW: { id: 'S', name: 'SLOW BALL', color: '#a9d3b8', textColor: '#2f6b4c' },
  HEART: { id: 'H', name: 'EXTRA HEART', color: '#dc8ea8', textColor: '#efeae0' }
};

export class PowerUpManager {
  constructor(stageWidth = 560, stageHeight = 420) {
    this.stageWidth = stageWidth;
    this.stageHeight = stageHeight;
    this.items = [];
  }

  reset() {
    this.items = [];
  }

  spawn(x, y) {
    // 18% chance to spawn a capsule upon breaking a brick
    if (Math.random() > 0.18) return;

    const roll = Math.random();
    let type = POWERUP_TYPES.WIDE;
    if (roll < 0.25) type = POWERUP_TYPES.WIDE;
    else if (roll < 0.50) type = POWERUP_TYPES.MULTI;
    else if (roll < 0.72) type = POWERUP_TYPES.LASER;
    else if (roll < 0.88) type = POWERUP_TYPES.SLOW;
    else type = POWERUP_TYPES.HEART;

    this.items.push({
      x,
      y,
      width: 24,
      height: 14,
      vy: 2.2,
      type
    });
  }

  update(deltaMs, paddle) {
    const collected = [];

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.y += item.vy;

      // Check collision with paddle
      const halfW = paddle.width / 2;
      if (
        item.y + item.height / 2 >= paddle.y &&
        item.y - item.height / 2 <= paddle.y + paddle.height &&
        item.x + item.width / 2 >= paddle.x - halfW &&
        item.x - item.width / 2 <= paddle.x + halfW
      ) {
        collected.push(item.type);
        this.items.splice(i, 1);
        continue;
      }

      // Check floor boundary
      if (item.y > this.stageHeight + 20) {
        this.items.splice(i, 1);
      }
    }

    return collected;
  }

  draw(ctx) {
    ctx.save();
    ctx.font = '9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const item of this.items) {
      const px = Math.round(item.x - item.width / 2);
      const py = Math.round(item.y - item.height / 2);

      // Pill Background
      ctx.fillStyle = '#141310';
      ctx.fillRect(px - 1, py - 1, item.width + 2, item.height + 2);

      ctx.fillStyle = item.type.color;
      ctx.fillRect(px, py, item.width, item.height);

      // Letter Tag
      ctx.fillStyle = item.type.textColor;
      ctx.fillText(item.type.id, item.x, item.y + 1);
    }

    ctx.restore();
  }
}
