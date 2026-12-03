// Elementos do DOM
const splashScreen = document.getElementById('splash-screen');
const mainScreen = document.getElementById('main-screen');
const treeHotspot = document.getElementById('tree-hotspot');
const enterBtn = document.getElementById('enter-btn');
const backBtn = document.getElementById('back-btn');
const celebrateBtn = document.getElementById('celebrate-btn');
const transitionFlash = document.getElementById('transition-flash');
const escutaForm = document.getElementById('escuta-ceu-form');
const formFeedback = document.getElementById('form-feedback');

// Fallback caso a imagem local não carregue
function handleImageError(imgElement) {
  const img = imgElement || document.getElementById('hero-img');
  const fallback = document.getElementById('fallback-banner');

  if (img) {
    if (img.dataset.errorHandled === 'true') return;
    img.dataset.errorHandled = 'true';
    img.style.display = 'none';
  }

  if (fallback) {
    fallback.classList.add('active');
  }
}

function handleImageFallback(imgElement, fallbackUrl) {
  const img = imgElement || document.getElementById('hero-img');
  if (!img) {
    handleImageError();
    return;
  }

  if (fallbackUrl && img.dataset.fallbackApplied !== 'true') {
    img.dataset.fallbackApplied = 'true';
    img.src = fallbackUrl;
    return;
  }

  handleImageError(img);
}

window.handleImageError = handleImageError;
window.handleImageFallback = handleImageFallback;

// =========================================================
// SISTEMA DE PARTÍCULAS DOURADAS (CANVAS)
// =========================================================
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let ambientParticles = [];

function initAmbientParticles() {
  ambientParticles = [];
  const count = Math.min(45, Math.floor(window.innerWidth / 28));
  for (let i = 0; i < count; i++) {
    ambientParticles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2.2 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.45 - 0.15,
      alpha: Math.random() * 0.6 + 0.2,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initAmbientParticles();
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Explosão de partículas douradas ao clicar
function spawnGoldenBurst(originX, originY, amount = 75) {
  const colors = ['#ffe7a3', '#ffd166', '#d4af37', '#ffffff', '#ff9f43'];
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6.5 + 1.8;
    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.2,
      r: Math.random() * 3.5 + 1.2,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: Math.random() * 0.018 + 0.012,
      gravity: 0.07
    });
  }
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Desenhar partículas ambientes
  ambientParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.phase += 0.03;

    if (p.y < -10) p.y = canvas.height + 10;
    if (p.x < -10) p.x = canvas.width + 10;
    if (p.x > canvas.width + 10) p.x = -10;

    const currentAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 226, 138, ${currentAlpha})`;
    ctx.fill();
  });

  // Desenhar partículas de explosão
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= 0.985;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ffd166';
    ctx.fill();
    ctx.restore();
  }

  requestAnimationFrame(animateParticles);
}
animateParticles();

// =========================================================
// NAVEGAÇÃO ENTRE TELA INICIAL E TELA PRINCIPAL
// =========================================================
let isTransitioning = false;

function enterExperience(event) {
  if (isTransitioning) return;
  isTransitioning = true;

  let originX = window.innerWidth / 2;
  let originY = window.innerHeight * 0.66;

  if (event && event.currentTarget && typeof event.currentTarget.getBoundingClientRect === 'function') {
    const rect = event.currentTarget.getBoundingClientRect();
    originX = rect.left + rect.width / 2;
    originY = rect.top + rect.height / 2;
  }

  spawnGoldenBurst(originX, originY, 90);
  transitionFlash.classList.add('active');

  setTimeout(() => {
    transitionFlash.classList.remove('active');
    splashScreen.classList.add('hidden');
    mainScreen.classList.add('visible');
    mainScreen.setAttribute('aria-hidden', 'false');
    isTransitioning = false;
  }, 380);
}

function returnToSplash() {
  if (isTransitioning) return;
  isTransitioning = true;

  mainScreen.classList.remove('visible');
  mainScreen.setAttribute('aria-hidden', 'true');

  setTimeout(() => {
    splashScreen.classList.remove('hidden');
    isTransitioning = false;
  }, 300);
}

// Eventos de clique
if (treeHotspot) treeHotspot.addEventListener('click', enterExperience);
if (enterBtn) enterBtn.addEventListener('click', enterExperience);
if (backBtn) backBtn.addEventListener('click', returnToSplash);

if (celebrateBtn) {
  celebrateBtn.addEventListener('click', (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnGoldenBurst(rect.left + rect.width / 2, rect.top, 85);
    spawnGoldenBurst(window.innerWidth * 0.25, window.innerHeight * 0.35, 55);
    spawnGoldenBurst(window.innerWidth * 0.75, window.innerHeight * 0.35, 55);
  });
}

// Envio do formulário Escuta CEU
if (escutaForm && formFeedback) {
  escutaForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const selectedCeu = escutaForm.querySelector('input[name="ceu"]:checked');
    const nome = escutaForm.elements.nome.value.trim();
    const telefone = escutaForm.elements.telefone.value.trim();
    const q1 = escutaForm.elements.atividades_cultura_esporte.value.trim();
    const q2 = escutaForm.elements.melhorias_cultura_esporte.value.trim();
    const q3 = escutaForm.elements.sugestao_elogio_comentario.value.trim();

    if (!selectedCeu && !nome && !q1 && !q2 && !q3) {
      formFeedback.textContent = 'Preencha ao menos o CEU, seu nome ou uma resposta antes de enviar.';
      formFeedback.classList.add('error');
      return;
    }

    formFeedback.classList.remove('error');
    const ceuLabel = selectedCeu ? ` (${selectedCeu.value})` : '';
    formFeedback.textContent = `Obrigado${nome ? `, ${nome}` : ''}! Sua participação no Escuta CEU${ceuLabel} foi registrada.`;

    const submitBtn = document.getElementById('submit-ceu-btn');
    if (submitBtn) {
      const rect = submitBtn.getBoundingClientRect();
      spawnGoldenBurst(rect.left + rect.width / 2, rect.top, 60);
    }

    escutaForm.reset();
    if (telefone) {
      escutaForm.elements.telefone.value = '';
    }
  });
}

// Suporte à tecla Enter na tela inicial
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && splashScreen && !splashScreen.classList.contains('hidden')) {
    const activeTag = document.activeElement && document.activeElement.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

    const targetEl = treeHotspot || enterBtn;
    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      enterExperience({
        currentTarget: {
          getBoundingClientRect: () => rect
        }
      });
    } else {
      enterExperience();
    }
  }
});