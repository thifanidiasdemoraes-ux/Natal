// Arquivo de lógica: script.js

// Destino obrigatório das respostas do formulário Escuta CEU
const DESTINO_EMAIL = 'michele.borges@phorte.org.br';
// Opcional: informe um endpoint POST (ex.: FormSubmit/Formspree/backend próprio) para envio automático sem abrir cliente de e-mail
const DESTINO_EMAIL_ENDPOINT = '';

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
const ctx = canvas ? canvas.getContext('2d') : null;
let particles = [];
let ambientParticles = [];

function initAmbientParticles() {
  if (!canvas) return;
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
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initAmbientParticles();
}

// Explosão de partículas douradas ao clicar
function spawnGoldenBurst(originX, originY, amount = 75) {
  if (!ctx) return;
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
  if (!canvas || !ctx) return;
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

if (canvas && ctx) {
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  animateParticles();
}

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
  if (transitionFlash) transitionFlash.classList.add('active');

  setTimeout(() => {
    if (transitionFlash) transitionFlash.classList.remove('active');
    if (splashScreen) splashScreen.classList.add('hidden');
    if (mainScreen) {
      mainScreen.classList.add('visible');
      mainScreen.setAttribute('aria-hidden', 'false');
    }
    isTransitioning = false;
  }, 380);
}

function returnToSplash() {
  if (isTransitioning) return;
  isTransitioning = true;

  if (mainScreen) {
    mainScreen.classList.remove('visible');
    mainScreen.setAttribute('aria-hidden', 'true');
  }

  setTimeout(() => {
    if (splashScreen) splashScreen.classList.remove('hidden');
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

// Monta assunto e corpo do e-mail com as respostas do formulário
function buildEmailPayload(dados) {
  const assunto = `Respostas Escuta CEU${dados.ceu ? ` - ${dados.ceu}` : ''}${dados.nome ? ` (${dados.nome})` : ''}`;
  const corpo = [
    `Destinatário: ${DESTINO_EMAIL}`,
    `CEU: ${dados.ceu || 'Não informado'}`,
    `Nome: ${dados.nome || 'Não informado'}`,
    `Telefone / WhatsApp: ${dados.telefone || 'Não informado'}`,
    '',
    '1. Quais atividades ou iniciativas você gostaria que o CEU oferecesse nas áreas de Cultura e Esporte?',
    dados.q1 || 'Não respondido',
    '',
    '2. O que podemos melhorar? Cultura e Esporte',
    dados.q2 || 'Não respondido',
    '',
    '3. Deixe sua sugestão, elogio ou comentário:',
    dados.q3 || 'Não respondido'
  ].join('\n');

  return { assunto, corpo };
}

// Envio do formulário Escuta CEU para DESTINO_EMAIL
if (escutaForm && formFeedback) {
  escutaForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const selectedCeu = escutaForm.querySelector('input[name="ceu"]:checked');
    const dados = {
      ceu: selectedCeu ? selectedCeu.value : '',
      nome: escutaForm.elements.nome ? escutaForm.elements.nome.value.trim() : '',
      telefone: escutaForm.elements.telefone ? escutaForm.elements.telefone.value.trim() : '',
      q1: escutaForm.elements.atividades_cultura_esporte ? escutaForm.elements.atividades_cultura_esporte.value.trim() : '',
      q2: escutaForm.elements.melhorias_cultura_esporte ? escutaForm.elements.melhorias_cultura_esporte.value.trim() : '',
      q3: escutaForm.elements.sugestao_elogio_comentario ? escutaForm.elements.sugestao_elogio_comentario.value.trim() : ''
    };

    if (!dados.ceu && !dados.nome && !dados.q1 && !dados.q2 && !dados.q3) {
      formFeedback.textContent = 'Preencha ao menos o CEU, seu nome ou uma resposta antes de enviar.';
      formFeedback.classList.add('error');
      return;
    }

    const { assunto, corpo } = buildEmailPayload(dados);
    const submitBtn = document.getElementById('submit-ceu-btn');
    if (submitBtn) {
      const rect = submitBtn.getBoundingClientRect();
      spawnGoldenBurst(rect.left + rect.width / 2, rect.top, 60);
    }

    if (DESTINO_EMAIL_ENDPOINT) {
      try {
        const resp = await fetch(DESTINO_EMAIL_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            to: DESTINO_EMAIL,
            _replyto: DESTINO_EMAIL,
            subject: assunto,
            message: corpo,
            ...dados
          })
        });

        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }

        formFeedback.classList.remove('error');
        formFeedback.textContent = `Resposta enviada para ${DESTINO_EMAIL}!`;
        escutaForm.reset();
        return;
      } catch (err) {
        formFeedback.classList.add('error');
        formFeedback.textContent = `Falha no envio automático para ${DESTINO_EMAIL}. Abrindo seu e-mail...`;
      }
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(`Para: ${DESTINO_EMAIL}\nAssunto: ${assunto}\n\n${corpo}`);
      } catch (_) {
        // Ignora bloqueio de clipboard
      }
    }

    const mailtoUrl = `mailto:${encodeURIComponent(DESTINO_EMAIL)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    window.location.href = mailtoUrl;

    formFeedback.classList.remove('error');
    formFeedback.textContent = `Preparado para ${DESTINO_EMAIL} (resumo copiado e e-mail aberto). Para envio automático sem abrir e-mail, configure DESTINO_EMAIL_ENDPOINT no script.js.`;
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