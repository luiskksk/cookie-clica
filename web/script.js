(() => {
  let pontos = 0;
  let pontosPorClique = 1;

  const score = document.getElementById("score");
  const cookie = document.getElementById("cookieButton");
  const newCookie = document.getElementById("newCookie");
  const notice = document.getElementById("notice");
  const soundToggle = document.getElementById("soundToggle");

  const tamanhoOriginal = {
    width: 494,
    height: 500,
    left: 249,
    top: 204
  };

  let somAtivo = false;
  let audioContext = null;
  let noticeTimer = null;

  function atualizarPlacar() {
    score.textContent = pontos.toString().padStart(4, "0");
  }

  function mostrarAviso(mensagem) {
    notice.textContent = mensagem;
    notice.classList.add("show");
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.classList.remove("show"), 2200);
  }

  function tocarBeep(frequencia = 150, duracao = 0.07) {
    if (!somAtivo) return;

    try {
      audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audioContext.state === "suspended") audioContext.resume();

      const oscilador = audioContext.createOscillator();
      const volume = audioContext.createGain();

      oscilador.type = "square";
      oscilador.frequency.value = frequencia;
      volume.gain.setValueAtTime(0.035, audioContext.currentTime);
      volume.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duracao);

      oscilador.connect(volume);
      volume.connect(audioContext.destination);
      oscilador.start();
      oscilador.stop(audioContext.currentTime + duracao);
    } catch (erro) {
      // O jogo continua funcionando mesmo se o navegador bloquear o áudio.
    }
  }

  function comprarUpgrade(custo, aumento, mensagem) {
    if (pontos >= custo) {
      pontos -= custo;
      pontosPorClique += aumento;
      atualizarPlacar();
      tocarBeep(440, 0.1);
    } else {
      mostrarAviso(mensagem);
    }
  }

  cookie.addEventListener("click", () => {
    tocarBeep(150, 0.045);

    const largura = cookie.offsetWidth;
    const altura = cookie.offsetHeight;

    if (largura > 50 && altura > 50) {
      cookie.style.width = (largura - 15) + "px";
      cookie.style.height = (altura - 15) + "px";
    }

    if (pontos + pontosPorClique <= 6767) {
      pontos += pontosPorClique;
      atualizarPlacar();
    } else if (pontos < 6767) {
      pontos = 6767;
      atualizarPlacar();
    } else {
      score.textContent = "6767 (MÁXIMO)";
    }
  });

  document.getElementById("buy2").addEventListener("click", () => {
    comprarUpgrade(10, 2, "Pontos insuficientes para comprar +2 por clique!");
  });

  document.getElementById("buy5").addEventListener("click", () => {
    comprarUpgrade(100, 5, "Pontos insuficientes para comprar +5 por clique!");
  });

  document.getElementById("buy50").addEventListener("click", () => {
    comprarUpgrade(350, 50, "Pontos insuficientes para comprar +50 por clique!");
  });

  newCookie.addEventListener("click", () => {
    if (pontos >= 10) {
      pontos -= 10;
      atualizarPlacar();

      cookie.style.width = tamanhoOriginal.width + "px";
      cookie.style.height = tamanhoOriginal.height + "px";
      cookie.style.left = tamanhoOriginal.left + "px";
      cookie.style.top = tamanhoOriginal.top + "px";

      tocarBeep(600, 0.12);
    } else {
      mostrarAviso("Pontos insuficientes para comprar um novo Cookie!");
    }
  });

  soundToggle.addEventListener("click", () => {
    somAtivo = !somAtivo;
    soundToggle.textContent = somAtivo ? "Som: ligado" : "Som: desligado";
    soundToggle.setAttribute("aria-pressed", String(somAtivo));
    if (somAtivo) tocarBeep(330, 0.1);
  });

  atualizarPlacar();
})();