// ============================================================================
// VOTE NEKO PRESIDENTE 6767 — Lógica Principal do Jogo (game.js)
// ============================================================================

// --- 1. CONFIGURAÇÕES GERAIS E CONSTANTES ---
const TOTAL_ONDAS = 10;
const GANHO_POR_ZUMBI = 5;
const CUSTO_EVOLUCAO_BASE = 50;
const CUSTO_REPARO_BASE = 30;
const CUSTO_EVOLUCAO_TORRETA = 100;
const ESCUDO_VIDA = 50;
const ESCUDO_DURACAO_MS = 3000;   // 3 segundos ativo
const ESCUDO_RECARGA_MS = 60000;  // 1 minuto (60 segundos) de recarga

// Verifica se o usuário prefere menos animações no dispositivo
const prefereMenosAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- 2. REFERÊNCIAS AOS ELEMENTOS DA TELA (HTML) ---
const canvas = document.getElementById("tela-jogo");
const ctx = canvas.getContext("2d");

const hudOnda = document.getElementById("hud-onda");
const hudInimigos = document.getElementById("hud-inimigos");
const hudDinheiro = document.getElementById("hud-dinheiro");
const hudVidaBase = document.getElementById("hud-vida-base");
const hudEscudoAtivo = document.getElementById("hud-escudo-ativo");
const hudPontos = document.getElementById("hud-pontos");
const barraFeedback = document.getElementById("barra-feedback");

const telaInicial = document.getElementById("tela-inicial");
const painelDesafio = document.getElementById("painel-desafio");
const telaFinal = document.getElementById("tela-final");

const desafioPergunta = document.getElementById("desafio-pergunta");
const desafioOpcoes = document.getElementById("desafio-opcoes");
const desafioExplicacao = document.getElementById("desafio-explicacao");
const btnProximaOnda = document.getElementById("btn-proxima-onda");

const finalTitulo = document.getElementById("final-titulo");
const finalResumo = document.getElementById("final-resumo");
const finalDetalhes = document.getElementById("final-detalhes");

const btnEscudo = document.getElementById("btn-escudo");
const btnReparar = document.getElementById("btn-reparar");
const btnBaseFortaleza = document.getElementById("btn-base-fortaleza");
const btnBaseExpansao = document.getElementById("btn-base-expansao");

const botoesSlot = [
  document.getElementById("btn-slot-0"),
  document.getElementById("btn-slot-1"),
  document.getElementById("btn-slot-2")
];

const btnEvoFogo = document.getElementById("btn-evo-fogo");
const btnEvoAcido = document.getElementById("btn-evo-acido");
const btnEvoMetralhadora = document.getElementById("btn-evo-metralhadora");

// --- 3. BANCO DE DESAFIOS DE RACIOCÍNIO LÓGICO ---
const DESAFIOS_LOGICOS = [
  {
    pergunta: "Na Onda 1 veio 1 zumbi e na Onda 2 vieram 2. Seguindo a lógica de dobrar, quantos vêm na Onda 3?",
    opcoes: ["3 zumbis", "4 zumbis", "6 zumbis"],
    correta: 1,
    explicacao: "Correto! Dobrar significa multiplicar por 2. Como 2 x 2 = 4, a Onda 3 terá 4 zumbis."
  },
  {
    pergunta: "Cada zumbi derrotado rende $5. Se você derrotar todos os 8 zumbis da Onda 4, quanto vai ganhar?",
    opcoes: ["$35", "$40", "$45"],
    correta: 1,
    explicacao: "Boa conta! 8 zumbis multiplicados por $5 cada um resultam em $40 de recurso."
  },
  {
    pergunta: "Você tem $100 e uma horda gigante de zumbis juntos está vindo. Qual torreta atinge vários ao mesmo tempo?",
    opcoes: ["Lança-chamas (Área)", "Torreta Básica", "Nenhuma"],
    correta: 0,
    explicacao: "Isso aí! O Lança-chamas queima uma área inteira, sendo a escolha lógica contra grupos grandes."
  },
  {
    pergunta: "Se a Onda 5 tem 16 zumbis e a próxima sempre dobra, quantos zumbis aparecerão na Onda 6?",
    opcoes: ["24 zumbis", "30 zumbis", "32 zumbis"],
    correta: 2,
    explicacao: "Exato! O dobro de 16 é 32 (16 x 2 = 32). A quantidade cresce muito rápido!"
  },
  {
    pergunta: "A Base Fortaleza dá mais vida, enquanto a Base Expansão libera 3 espaços de torreta. Qual aumenta seu poder de ataque?",
    opcoes: ["Base Fortaleza", "Base Expansão", "As duas têm 3 espaços"],
    correta: 1,
    explicacao: "Perfeito! Com 3 espaços de torreta, a Base Expansão permite combinar fogo, ácido e metralhadora."
  },
  {
    pergunta: "O escudo dura apenas 3 segundos e leva 60 segundos para recarregar. Qual é o momento lógico para ativá-lo?",
    opcoes: ["Quando não há zumbis", "Logo quando vários zumbis encostarem na base", "No começo da onda vazia"],
    correta: 1,
    explicacao: "Estratégia pura! Ativar o escudo no momento do impacto absorve até 50 de dano e salva sua base."
  },
  {
    pergunta: "Qual número completa esta sequência lógica de ondas: 1, 2, 4, 8, 16, 32, 64, ___?",
    opcoes: ["96", "120", "128"],
    correta: 2,
    explicacao: "Mandou bem! 64 x 2 = 128 zumbis na Onda 8. Prepare suas torretas evoluídas!"
  },
  {
    pergunta: "Um zumbi blindado tem muita vida. A Torreta de Ácido corrói a armadura aos poucos. Qual é a vantagem disso?",
    opcoes: ["Causa dano contínuo mesmo após o tiro", "Deixa o zumbi mais rápido", "Não gasta dinheiro"],
    correta: 0,
    explicacao: "Correto! O efeito corrosivo do ácido continua tirando vida do inimigo enquanto as outras torretas atiram."
  },
  {
    pergunta: "Na Onda 10 vem o Chefão Zumbi junto com a horda máxima (512). Qual combinação de defesa é mais inteligente?",
    opcoes: ["Deixar tudo sem evolução", "Combinar ataque em área e tiro rápido", "Gastar tudo só em reparo"],
    correta: 1,
    explicacao: "Excelente raciocínio! Combinar diferentes tipos de torreta cobre tanto os grupos quanto o Chefão."
  }
];

// --- 4. ESTADO DO JOGO ---
let estado = {
  fase: "inicio", // "inicio", "jogando", "desafio", "fim"
  ondaAtual: 1,
  dinheiro: 50,
  pontos: 0,
  tempoInicioMs: 0,
  ultimoQuadroMs: 0,

  // Dados da Base
  tipoBase: "padrao", // "padrao", "fortaleza", "expansao"
  vidaBase: 100,
  vidaBaseMax: 100,
  espacosMax: 1,
  espacoSelecionado: 0,

  // Dados do Escudo (50 de vida por 3s, 1 min de recarga)
  escudoAtual: 0,
  escudoTempoRestanteMs: 0,
  escudoRecargaRestanteMs: 0,

  // Torretas instaladas nos espaços
  torretas: [
    { tipo: "basica", tempoRecargaTiro: 0 },
    null,
    null
  ],

  // Controle de inimigos na onda
  zumbisParaNascer: 0,
  tempoProximoNascimentoMs: 0,
  intervaloNascimentoMs: 800,
  zumbis: [],
  projeteis: [],
  particulas: [],
  efeitoTremor: 0
};

// Definição das propriedades de cada tipo de torreta
const INFO_TORRETAS = {
  basica: {
    nome: "Básica",
    cor: "#94a3b8",
    cadenciaMs: 700,
    dano: 20,
    alcance: 580,
    velocidadeTiro: 460
  },
  fogo: {
    nome: "Lança-chamas",
    cor: "#fb923c",
    cadenciaMs: 320,
    dano: 14,
    alcance: 320,
    velocidadeTiro: 340
  },
  acido: {
    nome: "Ácido",
    cor: "#a3e635",
    cadenciaMs: 650,
    dano: 22,
    alcance: 620,
    velocidadeTiro: 420
  },
  metralhadora: {
    nome: "Metralhadora",
    cor: "#60a5fa",
    cadenciaMs: 160,
    dano: 16,
    alcance: 650,
    velocidadeTiro: 620
  }
};

// --- 5. CONTRATO DE COMUNICAÇÃO COM O PORTAL (vrgame:*) ---
function enviarMensagemPortal(dados) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(dados, "*");
  }
}

function avisarAlturaPortal() {
  const alturaDocumento = document.documentElement.scrollHeight;
  enviarMensagemPortal({ type: "vrgame:resize", height: alturaDocumento });
}

window.addEventListener("message", (evento) => {
  const mensagem = evento.data;
  if (!mensagem || typeof mensagem !== "object") return;

  // Alterna o tema quando o portal solicitar
  if (mensagem.type === "vrgame:theme") {
    const temaRecebido = mensagem.theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", temaRecebido);
    avisarAlturaPortal();
  }

  // Alterna tela cheia quando o portal solicitar
  if (mensagem.type === "vrgame:fullscreen") {
    alternarTelaCheia();
  }
});

window.addEventListener("resize", avisarAlturaPortal);

// --- 6. FUNÇÕES DE FEEDBACK E INTERFACE ---
function mostrarFeedback(texto) {
  barraFeedback.textContent = texto;
}

function atualizarInterface() {
  hudOnda.textContent = `${estado.ondaAtual} / ${TOTAL_ONDAS}`;
  const totalNaOnda = Math.pow(2, estado.ondaAtual - 1);
  const restantes = estado.zumbisParaNascer + estado.zumbis.length;
  hudInimigos.textContent = estado.fase === "jogando" ? `${restantes} / ${totalNaOnda}` : `${totalNaOnda}`;

  hudDinheiro.textContent = `$${estado.dinheiro}`;
  hudVidaBase.textContent = `${Math.max(0, Math.ceil(estado.vidaBase))} / ${estado.vidaBaseMax}`;
  hudEscudoAtivo.textContent = `${Math.max(0, Math.ceil(estado.escudoAtual))}`;
  hudPontos.textContent = `${estado.pontos}`;

  // Atualiza botão do Escudo
  if (estado.escudoTempoRestanteMs > 0) {
    const segAtivo = (estado.escudoTempoRestanteMs / 1000).toFixed(1);
    btnEscudo.textContent = `Escudo ATIVO (${segAtivo}s)`;
    btnEscudo.disabled = true;
  } else if (estado.escudoRecargaRestanteMs > 0) {
    const segRecarga = Math.ceil(estado.escudoRecargaRestanteMs / 1000);
    btnEscudo.textContent = `Escudo (Recarga: ${segRecarga}s)`;
    btnEscudo.disabled = true;
  } else {
    btnEscudo.textContent = "Escudo (+50 / 3s) — Pronto";
    btnEscudo.disabled = estado.fase !== "jogando";
  }

  // Atualiza botões da Base
  btnReparar.disabled =
    estado.fase !== "jogando" ||
    estado.dinheiro < CUSTO_REPARO_BASE ||
    estado.vidaBase >= estado.vidaBaseMax;

  btnBaseFortaleza.disabled =
    estado.fase !== "jogando" ||
    estado.dinheiro < CUSTO_EVOLUCAO_BASE ||
    estado.tipoBase !== "padrao";

  btnBaseExpansao.disabled =
    estado.fase !== "jogando" ||
    estado.dinheiro < CUSTO_EVOLUCAO_BASE ||
    estado.tipoBase !== "padrao";

  if (estado.tipoBase === "fortaleza") {
    btnBaseFortaleza.textContent = "Base Fortaleza (Ativa)";
  } else if (estado.tipoBase === "expansao") {
    btnBaseExpansao.textContent = "Base Expansão (Ativa)";
  } else {
    btnBaseFortaleza.textContent = "Base Fortaleza (+150 Vida, 1 Espaço) — $50";
    btnBaseExpansao.textContent = "Base Expansão (70 Vida Máx, 3 Espaços) — $50";
  }

  // Atualiza botões dos 3 Espaços de Torreta
  for (let i = 0; i < 3; i++) {
    const botao = botoesSlot[i];
    const desbloqueado = i < estado.espacosMax;
    botao.disabled = !desbloqueado;
    botao.classList.toggle("ativo", i === estado.espacoSelecionado);

    if (desbloqueado && estado.torretas[i]) {
      const nomeTorreta = INFO_TORRETAS[estado.torretas[i].tipo].nome;
      botao.textContent = `Espaço ${i + 1}: ${nomeTorreta}`;
    } else {
      botao.textContent = `Espaço ${i + 1}: Bloqueado`;
    }
  }

  // Atualiza botões de Evolução da Torreta selecionada
  const torretaAtual = estado.torretas[estado.espacoSelecionado];
  const podeEvoluir =
    estado.fase === "jogando" &&
    estado.dinheiro >= CUSTO_EVOLUCAO_TORRETA &&
    torretaAtual !== null;

  btnEvoFogo.disabled = !podeEvoluir || (torretaAtual && torretaAtual.tipo === "fogo");
  btnEvoAcido.disabled = !podeEvoluir || (torretaAtual && torretaAtual.tipo === "acido");
  btnEvoMetralhadora.disabled = !podeEvoluir || (torretaAtual && torretaAtual.tipo === "metralhadora");
}

// --- 7. AÇÕES ESTRATÉGICAS DO JOGADOR ---
function ativarEscudo() {
  if (estado.fase !== "jogando") return;
  if (estado.escudoRecargaRestanteMs > 0 || estado.escudoTempoRestanteMs > 0) return;

  estado.escudoAtual = ESCUDO_VIDA;
  estado.escudoTempoRestanteMs = ESCUDO_DURACAO_MS;
  estado.escudoRecargaRestanteMs = ESCUDO_RECARGA_MS;

  mostrarFeedback("Escudo ativado! Ele absorve até 50 de dano por 3 segundos. Depois aguarde 1 minuto para recarregar.");
  atualizarInterface();
}

function repararBase() {
  if (estado.fase !== "jogando") return;
  if (estado.dinheiro < CUSTO_REPARO_BASE || estado.vidaBase >= estado.vidaBaseMax) return;

  estado.dinheiro -= CUSTO_REPARO_BASE;
  estado.vidaBase = Math.min(estado.vidaBaseMax, estado.vidaBase + 30);

  mostrarFeedback("Base consertada (+30 de vida)! Manter a base íntegra garante tempo para suas torretas agirem.");
  atualizarInterface();
}

function evoluirBase(novoTipo) {
  if (estado.fase !== "jogando") return;
  if (estado.tipoBase !== "padrao" || estado.dinheiro < CUSTO_EVOLUCAO_BASE) return;

  estado.dinheiro -= CUSTO_EVOLUCAO_BASE;
  estado.tipoBase = novoTipo;

  if (novoTipo === "fortaleza") {
    estado.vidaBaseMax = 250;
    estado.vidaBase = Math.min(250, estado.vidaBase + 150);
    estado.espacosMax = 1;
    mostrarFeedback("Base Fortaleza escolhida! Você ganhou muita resistência (+150 vida), mas terá apenas 1 espaço de torreta.");
  } else if (novoTipo === "expansao") {
    estado.vidaBaseMax = 70;
    estado.vidaBase = Math.min(70, estado.vidaBase);
    estado.espacosMax = 3;
    // Libera mais duas torretas básicas nos novos espaços
    estado.torretas[1] = { tipo: "basica", tempoRecargaTiro: 0 };
    estado.torretas[2] = { tipo: "basica", tempoRecargaTiro: 0 };
    mostrarFeedback("Base Expansão escolhida! Vida máxima reduzida para 70, mas agora você tem 3 espaços de torreta!");
  }

  atualizarInterface();
}

function selecionarEspaco(indice) {
  if (indice >= estado.espacosMax) return;
  estado.espacoSelecionado = indice;
  const nome = INFO_TORRETAS[estado.torretas[indice].tipo].nome;
  mostrarFeedback(`Espaço ${indice + 1} selecionado (Torreta ${nome}). Escolha uma evolução por $100.`);
  atualizarInterface();
}

function evoluirTorreta(tipoEvolucao) {
  if (estado.fase !== "jogando") return;
  if (estado.dinheiro < CUSTO_EVOLUCAO_TORRETA) return;

  const slot = estado.espacoSelecionado;
  const torreta = estado.torretas[slot];
  if (!torreta || torreta.tipo === tipoEvolucao) return;

  estado.dinheiro -= CUSTO_EVOLUCAO_TORRETA;
  torreta.tipo = tipoEvolucao;
  torreta.tempoRecargaTiro = 0;

  if (tipoEvolucao === "fogo") {
    mostrarFeedback(`Espaço ${slot + 1} evoluiu para Lança-chamas! Ideal para queimar vários zumbis juntos.`);
  } else if (tipoEvolucao === "acido") {
    mostrarFeedback(`Espaço ${slot + 1} evoluiu para Torreta de Ácido! Corrói zumbis resistentes continuamente.`);
  } else if (tipoEvolucao === "metralhadora") {
    mostrarFeedback(`Espaço ${slot + 1} evoluiu para Metralhadora! Disparos ultrarrápidos para eliminar ameaças velozes.`);
  }

  atualizarInterface();
}

// --- 8. CONTROLE DAS ONDAS E DESAFIOS LÓGICOS ---
function iniciarOnda(numeroOnda) {
  estado.ondaAtual = numeroOnda;
  estado.fase = "jogando";
  painelDesafio.classList.add("oculto");

  // Regra principal: a cada onda o número de inimigos dobra (1, 2, 4, 8, 16...)
  const quantidadeInimigos = Math.pow(2, numeroOnda - 1);
  estado.zumbisParaNascer = quantidadeInimigos;
  estado.tempoProximoNascimentoMs = 200;

  // Ajusta o intervalo de nascimento para cada onda durar cerca de 10 a 16 segundos
  const duracaoAlvoMs = Math.min(16000, 3500 + numeroOnda * 1200);
  estado.intervaloNascimentoMs = Math.max(25, duracaoAlvoMs / quantidadeInimigos);

  mostrarFeedback(`Onda ${numeroOnda} iniciada! ${quantidadeInimigos} zumbi(s) a caminho (o dobro da onda anterior).`);
  atualizarInterface();
  avisarAlturaPortal();
}

function abrirDesafioLogico() {
  estado.fase = "desafio";
  const indicePergunta = (estado.ondaAtual - 1) % DESAFIOS_LOGICOS.length;
  const desafio = DESAFIOS_LOGICOS[indicePergunta];

  desafioPergunta.textContent = desafio.pergunta;
  desafioOpcoes.innerHTML = "";
  desafioExplicacao.classList.add("oculto");
  desafioExplicacao.textContent = "";
  btnProximaOnda.classList.add("oculto");

  desafio.opcoes.forEach((textoOpcao, indice) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = textoOpcao;
    botao.addEventListener("click", () => responderDesafio(indice, desafio));
    desafioOpcoes.appendChild(botao);
  });

  painelDesafio.classList.remove("oculto");
  atualizarInterface();
  avisarAlturaPortal();
}

function responderDesafio(indiceEscolhido, desafio) {
  const botoes = desafioOpcoes.querySelectorAll("button");
  botoes.forEach((b) => {
    b.disabled = true;
  });

  const acertou = indiceEscolhido === desafio.correta;
  if (acertou) {
    estado.dinheiro += 45;
    estado.pontos += 100;
    desafioExplicacao.textContent = `Acertou (+$45)! ${desafio.explicacao}`;
    mostrarFeedback("Excelente raciocínio lógico! Você ganhou +$45 de bônus para investir na defesa.");
  } else {
    estado.dinheiro += 15;
    desafioExplicacao.textContent = `Quase lá (+$15 de apoio)! ${desafio.explicacao}`;
    mostrarFeedback("Leia a dica do desafio para planejar a próxima onda. Você ganhou +$15 de apoio.");
  }

  desafioExplicacao.classList.remove("oculto");
  btnProximaOnda.classList.remove("oculto");
  atualizarInterface();
  avisarAlturaPortal();
}

// --- 9. CRIAÇÃO DE INIMIGOS, TIROS E COMBATE ---
function criarZumbi() {
  const ehOndaFinal = estado.ondaAtual === TOTAL_ONDAS;
  const ehUltimoDaOndaFinal = ehOndaFinal && estado.zumbisParaNascer === 1;

  // Define 3 tipos variados de zumbis + o Chefão no final da Onda 10
  let tipo = "normal";
  let vida = 34 + estado.ondaAtual * 4;
  let velocidade = 48 + Math.random() * 14;
  let tamanho = 24;
  let cor = "#4ade80";
  let danoBase = 10;

  if (ehUltimoDaOndaFinal) {
    tipo = "chefe";
    vida = 950;
    velocidade = 34;
    tamanho = 44;
    cor = "#ef4444";
    danoBase = 45;
  } else {
    const sorteio = Math.random();
    if (estado.ondaAtual >= 3 && sorteio < 0.28) {
      // Zumbi corredor (rápido, pouca vida)
      tipo = "corredor";
      vida = 24 + estado.ondaAtual * 2;
      velocidade = 78 + Math.random() * 15;
      tamanho = 20;
      cor = "#facc15";
      danoBase = 8;
    } else if (estado.ondaAtual >= 5 && sorteio < 0.5) {
      // Zumbi blindado (lento, resistente)
      tipo = "blindado";
      vida = 75 + estado.ondaAtual * 6;
      velocidade = 36 + Math.random() * 8;
      tamanho = 28;
      cor = "#a855f7";
      danoBase = 16;
    }
  }

  // Posiciona em uma das faixas do chão da arena
  const pistaY = 175 + Math.random() * 125;

  estado.zumbis.push({
    x: canvas.width + 20,
    y: pistaY,
    vida: vida,
    vidaMax: vida,
    velocidade: velocidade,
    tamanho: tamanho,
    cor: cor,
    danoBase: danoBase,
    tipo: tipo,
    tempoAcidoMs: 0
  });
}

function atirarComTorreta(torreta, indiceSlot) {
  const info = INFO_TORRETAS[torreta.tipo];
  const origemX = 115;
  const origemY = 155 + indiceSlot * 52;

  // Encontra o zumbi mais próximo da base dentro do alcance
  let alvo = null;
  let menorX = Infinity;

  for (const zumbi of estado.zumbis) {
    if (zumbi.x - origemX <= info.alcance && zumbi.x < menorX) {
      menorX = zumbi.x;
      alvo = zumbi;
    }
  }

  if (!alvo) return;

  torreta.tempoRecargaTiro = info.cadenciaMs;

  if (torreta.tipo === "fogo") {
    // Lança-chamas atinge todos os zumbis na área frontal
    for (const zumbi of estado.zumbis) {
      if (zumbi.x <= origemX + info.alcance) {
        zumbi.vida -= info.dano;
        criarParticulas(zumbi.x, zumbi.y, "#fb923c", 3);
      }
    }
    criarParticulas(origemX + 40, origemY, "#fdba74", 6);
  } else {
    // Dispara projétil em direção ao alvo
    const dx = alvo.x - origemX;
    const dy = alvo.y - origemY;
    const distancia = Math.hypot(dx, dy) || 1;

    estado.projeteis.push({
      x: origemX,
      y: origemY,
      vx: (dx / distancia) * info.velocidadeTiro,
      vy: (dy / distancia) * info.velocidadeTiro,
      dano: info.dano,
      tipo: torreta.tipo,
      cor: info.cor
    });
  }
}

function criarParticulas(x, y, cor, quantidade) {
  if (prefereMenosAnimacao) return;
  for (let i = 0; i < quantidade; i++) {
    estado.particulas.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 90,
      vy: (Math.random() - 0.5) * 90,
      vidaMs: 260,
      cor: cor
    });
  }
}

function aplicarDanoNaBase(dano) {
  let danoRestante = dano;

  // Primeiro o escudo ativo absorve o dano
  if (estado.escudoAtual > 0) {
    const absorvido = Math.min(estado.escudoAtual, danoRestante);
    estado.escudoAtual -= absorvido;
    danoRestante -= absorvido;

    if (estado.escudoAtual <= 0) {
      estado.escudoTempoRestanteMs = 0;
    }
  }

  if (danoRestante > 0) {
    estado.vidaBase -= danoRestante;
    if (!prefereMenosAnimacao) {
      estado.efeitoTremor = 6;
    }
  }

  if (estado.vidaBase <= 0) {
    estado.vidaBase = 0;
    encerrarPartida("derrota");
  }
}

// --- 10. ATUALIZAÇÃO DO JOGO A CADA QUADRO ---
function atualizarJogo(deltaMs) {
  if (estado.fase !== "jogando") return;

  const deltaSeg = deltaMs / 1000;

  // Atualiza duração e recarga do Escudo
  if (estado.escudoTempoRestanteMs > 0) {
    estado.escudoTempoRestanteMs -= deltaMs;
    if (estado.escudoTempoRestanteMs <= 0) {
      estado.escudoTempoRestanteMs = 0;
      estado.escudoAtual = 0;
    }
  }

  if (estado.escudoRecargaRestanteMs > 0) {
    estado.escudoRecargaRestanteMs = Math.max(0, estado.escudoRecargaRestanteMs - deltaMs);
  }

  // Nascimento dos zumbis da onda
  if (estado.zumbisParaNascer > 0) {
    estado.tempoProximoNascimentoMs -= deltaMs;
    while (estado.zumbisParaNascer > 0 && estado.tempoProximoNascimentoMs <= 0) {
      criarZumbi();
      estado.zumbisParaNascer--;
      estado.tempoProximoNascimentoMs += estado.intervaloNascimentoMs;
    }
  }

  // Atualização das Torretas
  for (let i = 0; i < estado.espacosMax; i++) {
    const torreta = estado.torretas[i];
    if (!torreta) continue;

    if (torreta.tempoRecargaTiro > 0) {
      torreta.tempoRecargaTiro -= deltaMs;
    }
    if (torreta.tempoRecargaTiro <= 0 && estado.zumbis.length > 0) {
      atirarComTorreta(torreta, i);
    }
  }

  // Atualização dos Projéteis
  for (let i = estado.projeteis.length - 1; i >= 0; i--) {
    const p = estado.projeteis[i];
    p.x += p.vx * deltaSeg;
    p.y += p.vy * deltaSeg;

    // Remove projétil que saiu da tela
    if (p.x > canvas.width + 20 || p.y < 0 || p.y > canvas.height) {
      estado.projeteis.splice(i, 1);
      continue;
    }

    // Verifica colisão com algum zumbi
    for (const zumbi of estado.zumbis) {
      const dist = Math.hypot(p.x - zumbi.x, p.y - zumbi.y);
      if (dist <= zumbi.tamanho * 0.75) {
        zumbi.vida -= p.dano;

        // Se for ácido, aplica dano corrosivo por 2 segundos e respinga perto
        if (p.tipo === "acido") {
          zumbi.tempoAcidoMs = 2000;
          for (const outro of estado.zumbis) {
            if (outro !== zumbi && Math.hypot(outro.x - zumbi.x, outro.y - zumbi.y) < 55) {
              outro.vida -= p.dano * 0.5;
              outro.tempoAcidoMs = 1500;
            }
          }
        }

        criarParticulas(p.x, p.y, p.cor, 4);
        estado.projeteis.splice(i, 1);
        break;
      }
    }
  }

  // Atualização dos Zumbis
  for (let i = estado.zumbis.length - 1; i >= 0; i--) {
    const zumbi = estado.zumbis[i];
    zumbi.x -= zumbi.velocidade * deltaSeg;

    // Efeito contínuo de ácido
    if (zumbi.tempoAcidoMs > 0) {
      zumbi.tempoAcidoMs -= deltaMs;
      zumbi.vida -= 14 * deltaSeg;
    }

    // Verifica se o zumbi foi derrotado
    if (zumbi.vida <= 0) {
      estado.dinheiro += GANHO_POR_ZUMBI;
      estado.pontos += zumbi.tipo === "chefe" ? 500 : 10;
      criarParticulas(zumbi.x, zumbi.y, "#22c55e", 6);
      estado.zumbis.splice(i, 1);
      continue;
    }

    // Verifica se o zumbi chegou na muralha da base futurista
    if (zumbi.x <= 112) {
      aplicarDanoNaBase(zumbi.danoBase);
      criarParticulas(112, zumbi.y, "#ef4444", 6);
      estado.zumbis.splice(i, 1);
    }
  }

  // Atualização das Partículas visuais
  for (let i = estado.particulas.length - 1; i >= 0; i--) {
    const part = estado.particulas[i];
    part.x += part.vx * deltaSeg;
    part.y += part.vy * deltaSeg;
    part.vidaMs -= deltaMs;
    if (part.vidaMs <= 0) {
      estado.particulas.splice(i, 1);
    }
  }

  if (estado.efeitoTremor > 0) {
    estado.efeitoTremor = Math.max(0, estado.efeitoTremor - 25 * deltaSeg);
  }

  // Verifica se a onda atual terminou
  if (estado.fase === "jogando" && estado.zumbisParaNascer === 0 && estado.zumbis.length === 0) {
    if (estado.ondaAtual >= TOTAL_ONDAS) {
      encerrarPartida("vitoria");
    } else {
      abrirDesafioLogico();
    }
  }

  atualizarInterface();
}

// --- 11. DESENHO 2D PIXELADO NO CANVAS ---
function desenharCenario() {
  ctx.save();

  if (estado.efeitoTremor > 0 && !prefereMenosAnimacao) {
    const dx = (Math.random() - 0.5) * estado.efeitoTremor;
    const dy = (Math.random() - 0.5) * estado.efeitoTremor;
    ctx.translate(dx, dy);
  }

  // Céu do apocalipse zumbi (degradê em blocos pixelados)
  ctx.fillStyle = "#111827";
  ctx.fillRect(0, 0, canvas.width, 75);
  ctx.fillStyle = "#1e1b4b";
  ctx.fillRect(0, 75, canvas.width, 55);
  ctx.fillStyle = "#312e81";
  ctx.fillRect(0, 130, canvas.width, 30);

  // Lua pixelada e nuvens tóxicas
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(670, 26, 28, 28);
  ctx.fillStyle = "#111827";
  ctx.fillRect(686, 26, 12, 12);

  // Silhueta de prédios destruídos ao fundo
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(160, 82, 48, 78);
  ctx.fillRect(220, 102, 36, 58);
  ctx.fillRect(340, 74, 56, 86);
  ctx.fillRect(490, 92, 44, 68);
  ctx.fillRect(610, 78, 60, 82);

  // Chão devastado com linhas pixeladas
  ctx.fillStyle = "#1f2937";
  ctx.fillRect(0, 160, canvas.width, 180);
  ctx.fillStyle = "#374151";
  for (let x = 0; x < canvas.width; x += 32) {
    ctx.fillRect(x, 160, 16, 4);
    ctx.fillRect(x + 8, 220, 12, 4);
    ctx.fillRect(x, 285, 16, 4);
  }

  // Desenho da Base Futurista (lado esquerdo)
  const corBase =
    estado.tipoBase === "fortaleza"
      ? "#38bdf8"
      : estado.tipoBase === "expansao"
      ? "#a855f7"
      : "#64748b";

  // Corpo principal da base
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(12, 118, 96, 206);
  ctx.fillStyle = corBase;
  ctx.fillRect(12, 118, 96, 12);
  ctx.fillRect(96, 118, 12, 206);

  // Detalhes neon e antena Neko 6767 na base
  ctx.fillStyle = "#22d3ee";
  ctx.fillRect(26, 144, 18, 10);
  ctx.fillRect(26, 166, 18, 10);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(48, 94, 6, 24);
  ctx.fillRect(42, 88, 18, 8);

  // Desenho das Torretas nos espaços ativos
  for (let i = 0; i < estado.espacosMax; i++) {
    const torreta = estado.torretas[i];
    if (!torreta) continue;

    const info = INFO_TORRETAS[torreta.tipo];
    const ty = 145 + i * 52;

    // Base da torreta
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(88, ty, 28, 20);
    // Cano da torreta
    ctx.fillStyle = info.cor;
    ctx.fillRect(102, ty + 4, 24, 12);

    // Destaque no espaço selecionado
    if (i === estado.espacoSelecionado) {
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.strokeRect(86, ty - 2, 42, 24);
    }
  }

  // Campo de força quando o Escudo está ativo
  if (estado.escudoAtual > 0) {
    ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
    ctx.fillRect(114, 112, 16, 216);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(126, 112, 4, 216);
  }

  // Desenho dos Zumbis pixelados
  for (const z of estado.zumbis) {
    const metade = z.tamanho / 2;
    const zx = Math.round(z.x - metade);
    const zy = Math.round(z.y - metade);

    // Corpo pixelado do zumbi
    ctx.fillStyle = z.cor;
    ctx.fillRect(zx, zy, z.tamanho, z.tamanho);

    // Olhos vermelhos pixelados
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(zx + 4, zy + 5, 4, 4);

    // Efeito visual se estiver corroendo com ácido
    if (z.tempoAcidoMs > 0) {
      ctx.strokeStyle = "#a3e635";
      ctx.lineWidth = 2;
      ctx.strokeRect(zx - 2, zy - 2, z.tamanho + 4, z.tamanho + 4);
    }

    // Barra de vida acima do zumbi
    const proporcaoVida = Math.max(0, z.vida / z.vidaMax);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(zx, zy - 8, z.tamanho, 4);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(zx, zy - 8, Math.round(z.tamanho * proporcaoVida), 4);
  }

  // Desenho dos Projéteis
  for (const p of estado.projeteis) {
    ctx.fillStyle = p.cor;
    ctx.fillRect(Math.round(p.x - 4), Math.round(p.y - 3), 10, 6);
  }

  // Desenho das Partículas
  for (const part of estado.particulas) {
    ctx.fillStyle = part.cor;
    ctx.fillRect(Math.round(part.x), Math.round(part.y), 4, 4);
  }

  ctx.restore();
}

// Loop principal de animação
function loopPrincipal(tempoAtualMs) {
  if (!estado.ultimoQuadroMs) {
    estado.ultimoQuadroMs = tempoAtualMs;
  }
  const deltaMs = Math.min(100, tempoAtualMs - estado.ultimoQuadroMs);
  estado.ultimoQuadroMs = tempoAtualMs;

  atualizarJogo(deltaMs);
  desenharCenario();

  requestAnimationFrame(loopPrincipal);
}

// --- 12. INÍCIO, REINÍCIO E FINALIZAÇÃO DA PARTIDA ---
function iniciarNovaPartida() {
  estado = {
    fase: "jogando",
    ondaAtual: 1,
    dinheiro: 50,
    pontos: 0,
    tempoInicioMs: Date.now(),
    ultimoQuadroMs: performance.now(),
    tipoBase: "padrao",
    vidaBase: 100,
    vidaBaseMax: 100,
    espacosMax: 1,
    espacoSelecionado: 0,
    escudoAtual: 0,
    escudoTempoRestanteMs: 0,
    escudoRecargaRestanteMs: 0,
    torretas: [
      { tipo: "basica", tempoRecargaTiro: 0 },
      null,
      null
    ],
    zumbisParaNascer: 0,
    tempoProximoNascimentoMs: 0,
    intervaloNascimentoMs: 800,
    zumbis: [],
    projeteis: [],
    particulas: [],
    efeitoTremor: 0
  };

  telaInicial.classList.add("oculto");
  telaFinal.classList.add("oculto");
  painelDesafio.classList.add("oculto");

  iniciarOnda(1);
}

function encerrarPartida(motivo) {
  if (estado.fase === "fim") return;
  estado.fase = "fim";

  const tempoTotalMs = Math.max(1000, Date.now() - estado.tempoInicioMs);
  const segundosTotais = Math.round(tempoTotalMs / 1000);
  const pontuacaoMaxima = 2000;

  if (motivo === "vitoria") {
    estado.pontos += 500;
    finalTitulo.textContent = "Vitória! Base Protegida!";
    finalResumo.textContent = "Você sobreviveu às 10 ondas de zumbis e derrotou o Chefão!";
  } else if (motivo === "desistencia") {
    finalTitulo.textContent = "Missão Encerrada";
    finalResumo.textContent = `Você encerrou a defesa na Onda ${estado.ondaAtual} de ${TOTAL_ONDAS}.`;
  } else {
    finalTitulo.textContent = "Base Destruída!";
    finalResumo.textContent = `Os zumbis romperam a defesa na Onda ${estado.ondaAtual} de ${TOTAL_ONDAS}.`;
  }

  finalDetalhes.textContent = `Pontuação final: ${estado.pontos} pts | Tempo de jogo: ${segundosTotais}s`;

  painelDesafio.classList.add("oculto");
  telaFinal.classList.remove("oculto");
  atualizarInterface();
  avisarAlturaPortal();

  // Envia o resultado final para o portal conforme o contrato
  enviarMensagemPortal({
    type: "vrgame:finish",
    score: estado.pontos,
    maxScore: pontuacaoMaxima,
    timeMs: tempoTotalMs,
    detail: { jogo: "vote-neko-presidente-6767" }
  });
}

// --- 13. CONTROLES DE TEMA E TELA CHEIA ---
function alternarTema() {
  const atual = document.documentElement.getAttribute("data-theme");
  const proximo = atual === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", proximo);
}

function alternarTelaCheia() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

// --- 14. EVENTOS DOS BOTÕES ---
document.getElementById("btn-iniciar").addEventListener("click", iniciarNovaPartida);
document.getElementById("btn-reiniciar").addEventListener("click", iniciarNovaPartida);
document.getElementById("btn-desistir").addEventListener("click", () => {
  if (estado.fase === "jogando" || estado.fase === "desafio") {
    encerrarPartida("desistencia");
  }
});

document.getElementById("btn-tema").addEventListener("click", alternarTema);
document.getElementById("btn-tela-cheia").addEventListener("click", alternarTelaCheia);

btnProximaOnda.addEventListener("click", () => {
  iniciarOnda(estado.ondaAtual + 1);
});

btnEscudo.addEventListener("click", ativarEscudo);
btnReparar.addEventListener("click", repararBase);
btnBaseFortaleza.addEventListener("click", () => evoluirBase("fortaleza"));
btnBaseExpansao.addEventListener("click", () => evoluirBase("expansao"));

botoesSlot[0].addEventListener("click", () => selecionarEspaco(0));
botoesSlot[1].addEventListener("click", () => selecionarEspaco(1));
botoesSlot[2].addEventListener("click", () => selecionarEspaco(2));

btnEvoFogo.addEventListener("click", () => evoluirTorreta("fogo"));
btnEvoAcido.addEventListener("click", () => evoluirTorreta("acido"));
btnEvoMetralhadora.addEventListener("click", () => evoluirTorreta("metralhadora"));

// --- 15. INICIALIZAÇÃO AO CARREGAR A PÁGINA ---
atualizarInterface();
desenharCenario();
enviarMensagemPortal({ type: "vrgame:ready" });
avisarAlturaPortal();
requestAnimationFrame(loopPrincipal);