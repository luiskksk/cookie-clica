(() => {
  // Regras originais do jogo
  const REDUCAO_POR_CLIQUE = 15;

  let pontos = 0;
  let pontosPorClique = 1;
  let tamanhoOriginalCookie = 270;
  let tamanhoCookie = 270;
  let somAtivo = false;
  let audioContext = null;
  let avisoTimer = null;

  const elementos = {
    score: document.getElementById("score"),
    cookie: document.getElementById("cookieButton"),
    cookieArea: document.getElementById("cookieArea"),
    perClick: document.getElementById("perClick"),
    cookieSize: document.getElementById("cookieSize"),
    notice: document.getElementById("notice"),
    soundToggle: document.getElementById("soundToggle"),
    soundIcon: document.getElementById("soundIcon"),
    soundLabel: document.getElementById("soundLabel")
  };

  tamanhoOriginalCookie = elementos.cookie.getBoundingClientRect().width;
  tamanhoCookie = tamanhoOriginalCookie;

  function formatarPontos(valor) {
    return valor.toLocaleString("pt-BR");
  }

  function atualizarInterface() {
    elementos.score.textContent = pontos.toString().padStart(4, "0");
    elementos.perClick.textContent = formatarPontos(pontosPorClique) + (pontosPorClique === 1 ? " ponto" : " pontos");

    if (Math.abs(tamanhoCookie - tamanhoOriginalCookie) < 1) {
      elementos.cookieSize.textContent = "Tamanho original";
    } else if (tamanhoCookie <= 65) {
      elementos.cookieSize.textContent = "Quase acabou!";
    } else {
      elementos.cookieSize.textContent = "Mordido";
    }

    document.getElementById("level2").textContent = "PRÓXIMO CLIQUE: +" + formatarPontos(pontosPorClique + 2);
    document.getElementById("level5").textContent = "PRÓXIMO CLIQUE: +" + formatarPontos(pontosPorClique + 5);
    document.getElementById("level50").textContent = "PRÓXIMO CLIQUE: +" + formatarPontos(pontosPorClique + 50);
  }

  function mostrarAviso(mensagem) {
    elementos.notice.textContent = mensagem;
    elementos.notice.classList.add("show");
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => elementos.notice.classList.remove("show"), 2300);
  }

  function prepararAudio() {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { mostrarAviso("Seu navegador não liberou áudio Web Audio."); return false; }
      audioContext = new AudioCtx();
    }
    if (audioContext.state === "suspended") audioContext.resume();
    return true;
  }

  function tocarSom(frequencia = 180, duracao = .09, tipo = "triangle") {
    if (!somAtivo || !prepararAudio()) return;
    try {
      const oscilador = audioContext.createOscillator();
      const volume = audioContext.createGain();
      const inicio = audioContext.currentTime;
      oscilador.type = tipo;
      oscilador.frequency.setValueAtTime(frequencia, inicio);
      oscilador.frequency.exponentialRampToValueAtTime(Math.max(55, frequencia * .58), inicio + duracao);
      volume.gain.setValueAtTime(.13, inicio);
      volume.gain.exponentialRampToValueAtTime(.001, inicio + duracao);
      oscilador.connect(volume); volume.connect(audioContext.destination);
      oscilador.start(inicio); oscilador.stop(inicio + duracao);
    } catch (erro) { mostrarAviso("Não consegui iniciar o som. Confira o áudio do navegador."); }
  }

  function mostrarPontosFlutuantes(valor) {
    const texto = document.createElement("span");
    texto.className = "floating-point";
    texto.textContent = "+" + formatarPontos(valor);
    texto.style.left = (35 + Math.random() * 30) + "%";
    texto.style.top = (28 + Math.random() * 28) + "%";
    elementos.cookieArea.appendChild(texto);
    texto.addEventListener("animationend", () => texto.remove(), { once: true });
  }

  function animarClique() {
    elementos.cookieArea.classList.remove("is-clicking");
    // Reinicia a animação visual sem alterar o tamanho do botão.
    void elementos.cookieArea.offsetWidth;
    elementos.cookieArea.classList.add("is-clicking");
  }

  function clicarCookie() {
    tocarSom(155, .055, "triangle");
    animarClique();

    if (tamanhoCookie > 50) {
      tamanhoCookie = Math.max(50, tamanhoCookie - REDUCAO_POR_CLIQUE);
      elementos.cookie.style.width = tamanhoCookie + "px";
      elementos.cookie.style.height = tamanhoCookie + "px";
    }

    const ganho = pontosPorClique;
    pontos += ganho;
    mostrarPontosFlutuantes(ganho);

    atualizarInterface();

  }

  function comprarMelhoria(custo, aumento, descricao) {
    if (pontos < custo) {
      mostrarAviso("Pontos insuficientes para comprar " + descricao + "!");
      return;
    }

    pontos -= custo;
    pontosPorClique += aumento;
    atualizarInterface();
    tocarSom(420, .12, "sine");
    mostrarAviso("Melhoria comprada! Agora você ganha +" + formatarPontos(pontosPorClique) + " por clique.");
  }

  function comprarNovoCookie() {
    if (pontos < 10) {
      mostrarAviso("Pontos insuficientes para comprar um novo Cookie!");
      return;
    }

    pontos -= 10;
    tamanhoCookie = tamanhoOriginalCookie;
    elementos.cookie.style.width = tamanhoOriginalCookie + "px";
    elementos.cookie.style.height = tamanhoOriginalCookie + "px";
    atualizarInterface();
    tocarSom(600, .14, "sine");
    mostrarAviso("Cookie novinho em folha!");
  }

  elementos.cookie.addEventListener("click", clicarCookie);

  document.getElementById("buy2").addEventListener("click", () => {
    comprarMelhoria(10, 2, "+2 por clique");
  });

  document.getElementById("buy5").addEventListener("click", () => {
    comprarMelhoria(100, 5, "+5 por clique");
  });

  document.getElementById("buy50").addEventListener("click", () => {
    comprarMelhoria(350, 50, "+50 por clique");
  });

  document.getElementById("newCookie").addEventListener("click", comprarNovoCookie);

  elementos.soundToggle.addEventListener("click", () => {
    somAtivo = !somAtivo;
    elementos.soundToggle.setAttribute("aria-pressed", String(somAtivo));
    elementos.soundIcon.textContent = somAtivo ? "♫" : "♪";
    elementos.soundLabel.textContent = somAtivo ? "Som ligado" : "Som desligado";
    if (somAtivo) { prepararAudio(); tocarSom(660, .18, "square"); mostrarAviso("SOM LIGADO! 🔊"); } else { mostrarAviso("Som desligado."); }
  });

  const memes = [
    ["https://i.imgflip.com/1g8my4.jpg", "QUANDO O COOKIE PAGA O ALUGUEL"],
    ["https://i.imgflip.com/26am.jpg", "EU DEPOIS DE +1 PONTO"],
    ["https://i.imgflip.com/1bij.jpg", "NÃO TEM COMO PARAR"],
    ["https://i.imgflip.com/1ur9b0.jpg", "MINHA ECONOMIA"],
    ["https://i.imgflip.com/1otk96.jpg", "EU E MEUS 3 PONTOS"],
    ["https://i.imgflip.com/2fm6x.jpg", "ABSOLUTAMENTE CINEMA"],
    ["https://i.imgflip.com/4t0m5.jpg", "O COOKIE ME OBSERVA"],
    ["https://i.imgflip.com/3lmzyx.jpg", "EU NO CONTROLE"]
  ];

  function espalharMemes() {
    const nuvem = document.getElementById("memeCloud");
    const embaralhados = [...memes].sort(() => Math.random() - 0.5).slice(0, 8);
    embaralhados.forEach(([imagem, frase], indice) => {
      const figurinha = document.createElement("div");
      figurinha.className = "meme-sticker";
      figurinha.style.setProperty("--tilt", (Math.random() * 18 - 9) + "deg");
      const foto = document.createElement("img");
      foto.src = imagem; foto.alt = frase; foto.loading = "lazy"; foto.referrerPolicy = "no-referrer";
      foto.onerror = () => figurinha.remove();
      const legenda = document.createElement("span");
      legenda.className = "meme-caption"; legenda.textContent = frase;
      figurinha.append(foto, legenda);
      figurinha.style.animationDelay = (indice * -.37) + "s";
      nuvem.appendChild(figurinha);
    });
  }

  espalharMemes();
  atualizarInterface();
})();