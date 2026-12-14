import { SECRETS } from './secrets.js';
export class SecretSystem {
  constructor(game) { this.game = game; }
  discovered(id) { return this.game.meta.secrets.includes(id); }
  discover(id) {
    if (!SECRETS[id]) { console.error('[secretos] id desconocido', id); return false; }
    if (this.discovered(id)) return false;
    this.game.meta.secrets.push(id); this.game.saveMeta();
    this.game.audio.sfx('secret'); this.game.toast('✦', 1200);
    return true;
  }
  get count() { return this.game.meta.secrets.length; }
  get total() { return Object.keys(SECRETS).length; }
}
