export class EasterEggManager {
  private konami = '38,38,40,40,37,39,37,39,66,65'; // Up, Up, Down, Down, Left, Right, Left, Right, B, A
  private sequence: number[] = [];

  constructor() {
    this.setupListeners();
  }

  private setupListeners() {
    window.addEventListener('keydown', (e) => {
      this.sequence.push(e.keyCode);
      this.sequence = this.sequence.slice(-10);
      
      if (this.sequence.join(',') === this.konami) {
        this.triggerAIOverdrive();
      }
    });
  }

  private triggerAIOverdrive() {
    const root = document.documentElement;
    const originalText = document.title;
    
    // Add "Overdrive" class for CSS animations
    root.classList.add('ai-overdrive');
    document.title = "⚠️ AI OVERDRIVE DETECTED ⚠️";

    // Play a "glitch" sound or just visual feedback
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[100] pointer-events-none bg-vscode-blue/10 backdrop-invert-[0.1] animate-pulse';
    document.body.appendChild(overlay);

    setTimeout(() => {
      root.classList.remove('ai-overdrive');
      document.title = originalText;
      overlay.remove();
    }, 5000);
  }
}
