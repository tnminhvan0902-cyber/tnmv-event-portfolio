/** A wheel burst (including its inertial tail) can claim at most one slide. */
export class SlideGesture {
  private last = -Infinity;
  private total = 0;
  consumed = false;

  constructor(private readonly quietMs = 240) {}

  input(delta: number, now: number): -1 | 0 | 1 {
    if (now - this.last > this.quietMs) {
      this.total = 0;
      this.consumed = false;
    }
    this.last = now;
    if (this.consumed) return 0;
    if (Math.sign(delta) !== Math.sign(this.total)) this.total = 0;
    this.total += delta;
    return Math.abs(this.total) >= 18 ? (this.total > 0 ? 1 : -1) : 0;
  }

  consume() {
    this.consumed = true;
  }
}
