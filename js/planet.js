


// let planetDead = false;

// export function isPlanetDead(){
//   return planetDead;
// }

// (function(){
//   const hud = document.getElementById('planet-hud');
//   if (!hud) return;

//   const bar = hud.querySelector('.health-bar');
//   const fill = hud.querySelector('.health-fill');
//   const planetIcon = hud.querySelector('.planet-icon');
//   const gameOver = document.getElementById('game-over');

//   const LIFE_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
//     <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
//       <defs>
//         <radialGradient id="g" cx="50%" cy="50%" r="50%">
//           <stop offset="0%" stop-color="#58c1ff"/>
//           <stop offset="100%" stop-color="#1b75ff"/>
//         </radialGradient>
//       </defs>
//       <circle cx="60" cy="60" r="55" fill="url(#g)"/>
//       <circle cx="45" cy="50" r="6" fill="#fff"/>
//       <circle cx="75" cy="50" r="6" fill="#fff"/>
//       <path d="M40 78 Q60 92 80 78" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
//     </svg>`);
//   const DEAD_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(`
//     <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
//       <defs>
//         <radialGradient id="g2" cx="50%" cy="50%" r="50%">
//           <stop offset="0%" stop-color="#555"/>
//           <stop offset="100%" stop-color="#2b2b2b"/>
//         </radialGradient>
//       </defs>
//       <circle cx="60" cy="60" r="55" fill="url(#g2)"/>
//       <path d="M38 44 L52 58 M52 44 L38 58" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
//       <path d="M68 44 L82 58 M82 44 L68 58" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
//       <path d="M40 85 Q60 72 80 85" fill="none" stroke="#ff2e2e" stroke-width="6" stroke-linecap="round"/>
//     </svg>`);

//   function setIconWithFallback(img, preferredUrl, fallbackUrl, alt){
//     if (!img) return;
//     img.alt = alt;
//     img.src = preferredUrl;
//     img.onerror = () => {
//       img.src = fallbackUrl;
//       img.alt = alt;
//     };
//   }

//   const DURATION_MS = 60_000;
//   let start = null;
//   let ended = false;

//   function setHealth(percent){
//     if (!fill || !bar) return;
//     const clamped = Math.max(0, Math.min(100, percent));
//     fill.style.width = clamped + '%';
//     bar.setAttribute('aria-valuenow', String(clamped));
//   }

//   function showGameOver(){
//     if (ended) return;
//     ended = true;
//     planetDead = true;
//     setHealth(0);
//     setIconWithFallback(planetIcon, '../assets/images/PLANET_dead.svg', DEAD_SVG, 'Planeta morto');
//     if (gameOver) gameOver.removeAttribute('hidden');
//   }

//   function step(ts){
//     if (start === null) start = ts;
//     const elapsed = ts - start;
//     const remaining = Math.max(0, DURATION_MS - elapsed);
//     const percent = (remaining / DURATION_MS) * 100;
//     setHealth(percent);

//     if (remaining <= 0) {
//       showGameOver();
//       return;
//     }
//     requestAnimationFrame(step);
//   }

//   planetDead = false;
//   setIconWithFallback(planetIcon, '../assets/images/PLANET_life.svg', LIFE_SVG, 'Planeta com vida');
//   setHealth(100);
//   requestAnimationFrame(step);
// })();
