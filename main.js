(() => {
  const WA = '5546991105293';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  // Programação de hoje: destaca o dia e leva o programa para a faixa do topo
  const hoje = new Date().getDay();
  const dia = document.querySelector(`.week-list li[data-day="${hoje}"]`);
  // (só existe na página inicial)
  if (dia) {
    dia.classList.add('is-today');
    const atalho = document.querySelector('[data-today]');
    if (atalho) atalho.textContent = dia.querySelector('strong').textContent;
  }

  // Links de WhatsApp com mensagem pronta
  const mensagens = {
    reserva: `Olá! Gostaria de reservar uma mesa no Maestro para ${DIAS[hoje]}. Somos __ pessoas, por volta das __h.`,
    pedido: 'Olá! Gostaria de fazer um pedido para entrega.',
  };
  document.querySelectorAll('[data-wa]').forEach((a) => {
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(mensagens[a.dataset.wa])}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // Cabeçalho sólido ao rolar e menu do celular
  const header = document.querySelector('.header');
  const nav = document.querySelector('.header-nav');
  const toggle = document.querySelector('.header-toggle');
  const wa = document.querySelector('.wa-float');
  const topo = document.querySelector('.hero, .page-hero');
  const celularMenu = document.body.classList.contains('page-menu') && matchMedia('(max-width: 860px)');
  let ultimoY = scrollY;
  const onScroll = () => {
    header.classList.toggle('is-solid', scrollY > 40);
    // no cardápio, no celular, o cabeçalho sai ao descer e volta ao subir
    if (celularMenu && Math.abs(scrollY - ultimoY) > 4) {
      const descendo = scrollY > ultimoY && scrollY > 300;
      document.body.classList.toggle('header-hidden', celularMenu.matches && descendo && !nav.classList.contains('is-open'));
      ultimoY = scrollY;
    }
    if (wa) wa.classList.toggle('is-hidden', scrollY < topo.offsetHeight * 0.6);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const fecharMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const aberto = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(aberto));
  });
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', fecharMenu));

  // Seção ativa na navegação
  const secoes = [...nav.querySelectorAll('a')].filter((a) => a.pathname === location.pathname && a.hash).map((a) => document.querySelector(a.hash)).filter(Boolean);
  if (document.body.classList.contains('page-menu')) nav.querySelector('a[href="cardapio.html"]').classList.add('is-active');
  const navIO = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      nav.querySelectorAll('a').forEach((a) => a.classList.toggle('is-active', a.hash === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach((s) => navIO.observe(s));

  // Abertura: troca lenta das fotos
  const fotos = [...document.querySelectorAll('.hero-media img')];
  if (!reduce && fotos.length > 1) {
    let i = 0;
    let timer;
    const girar = () => {
      fotos[i].classList.remove('is-on');
      i = (i + 1) % fotos.length;
      fotos[i].classList.add('is-on');
    };
    const iniciar = () => { timer = setInterval(girar, 6500); };
    iniciar();
    document.addEventListener('visibilitychange', () => {
      clearInterval(timer);
      if (!document.hidden) iniciar();
    });
  }

  // Abertura do logo: o retrato surge grande, encolhe e vai para a esquerda enquanto o nome entra
  // pela direita; o bigode enrola; depois o conjunto encolhe até o lugar dele no hero e o fundo aparece.
  // Clique ou tecla pulam para o fim.
  const raiz = document.documentElement;
  if (raiz.classList.contains('intro')) {
    scrollTo(0, 0);
    const logo = document.querySelector('.logo-anim');
    const timers = [];
    const encerrar = () => {
      timers.forEach(clearTimeout);
      logo.getAnimations().forEach((a) => a.cancel());
      raiz.classList.remove('intro', 'intro-reveal');
      removeEventListener('pointerdown', encerrar);
      removeEventListener('keydown', encerrar);
    };
    const assentar = () => {
      const de = logo.getBoundingClientRect();
      raiz.classList.add('intro-reveal');
      const para = logo.getBoundingClientRect();
      const dx = de.left + de.width / 2 - (para.left + para.width / 2);
      const dy = de.top + de.height / 2 - (para.top + para.height / 2);
      logo.animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${de.width / para.width})` }, { transform: 'none' }],
        { duration: 1000, easing: 'cubic-bezier(.65, 0, .25, 1)' },
      );
    };
    timers.push(setTimeout(assentar, 3500), setTimeout(encerrar, 5300));
    addEventListener('pointerdown', encerrar);
    addEventListener('keydown', encerrar);
  }

  // Na página inicial, os links internos rolam sem deixar #seção na URL,
  // assim recarregar a página volta ao topo com a abertura
  if (!document.body.classList.contains('page-menu')) {
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const alvo = a.hash && document.querySelector(a.hash);
      if (!alvo) return;
      e.preventDefault();
      alvo.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', location.pathname + location.search);
    }));
  }

  // Foto que viaja: a imagem do card "Massas e risotos" desce até o bloco de delivery
  // conforme a rolagem. Uma cópia fixa na tela vai da posição do card até a do delivery;
  // as duas imagens reais ficam escondidas enquanto a cópia está no caminho.
  const origem = document.querySelector('[data-fly="origem"]');
  const destino = document.querySelector('[data-fly="destino"]');
  if (origem && destino && !reduce) {
    const voo = document.createElement('img');
    voo.className = 'fly';
    voo.src = destino.getAttribute('src');
    voo.alt = '';
    voo.setAttribute('aria-hidden', 'true');
    document.body.append(voo);
    const card = origem.closest('.tile');
    const suave = (p) => (p < 0.5 ? 4 * p * p * p : 1 - ((-2 * p + 2) ** 3) / 2);
    const entre = (x, y, p) => x + (y - x) * p;
    let pedido = false;

    const voar = () => {
      pedido = false;
      const a = card.getBoundingClientRect();
      const b = destino.getBoundingClientRect();
      const vh = innerHeight;
      // começa quando o card passa de 30% da tela; termina com o delivery a 65% da tela
      const inicio = a.top + scrollY + a.height / 2 - vh * 0.3;
      const fim = b.top + scrollY + b.height / 2 - vh * 0.65;
      const p = fim > inicio ? Math.min(1, Math.max(0, (scrollY - inicio) / (fim - inicio))) : Number(scrollY >= fim);
      if (p >= 1) {
        // pousou no delivery: a viagem acontece uma vez só; o card recupera a foto (já fora da tela)
        voo.remove();
        origem.style.opacity = '';
        destino.style.opacity = '';
        card.classList.remove('is-empty');
        removeEventListener('scroll', pedir);
        removeEventListener('resize', pedir);
        return;
      }
      const noCaminho = p > 0;
      voo.classList.toggle('is-on', noCaminho);
      origem.style.opacity = p > 0 ? '0' : '';
      destino.style.opacity = p < 1 ? '0' : '';
      card.classList.toggle('is-empty', p > 0);
      if (!noCaminho) return;
      const e = suave(p);
      const arco = Math.sin(Math.PI * p);
      // na vertical a cópia desce de 30% para 65% da tela enquanto a página rola por baixo;
      // nas pontas ela coincide com o card e com o delivery, então a troca é invisível
      const x = entre(a.left, b.left, e);
      const y = entre(vh * 0.3 - a.height / 2, vh * 0.65 - b.height / 2, e);
      voo.style.width = `${entre(a.width, b.width, e)}px`;
      voo.style.height = `${entre(a.height, b.height, e)}px`;
      voo.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${arco * -3}deg) scale(${1 + arco * 0.06})`;
      voo.style.filter = `brightness(${entre(0.8, 1, e)})`;
    };
    const pedir = () => {
      if (pedido) return;
      pedido = true;
      requestAnimationFrame(voar);
    };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    addEventListener('load', pedir);
    voar();
  }

  // Entradas escalonadas
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('section').forEach((s) => {
    s.querySelectorAll('.reveal').forEach((el, n) => el.style.setProperty('--d', `${Math.min(n, 7) * 90}ms`));
  });
  document.querySelectorAll('.reveal, .cat').forEach((el) => io.observe(el));

  // Página do cardápio: Cozinha/Bar, seções, busca e filtros
  const conteudo = document.querySelector('.mcontent');
  if (conteudo) {
    const nav = document.querySelector('.mnav');
    const abas = [...nav.querySelectorAll('.mnav-groups button')];
    const grupos = [...nav.querySelectorAll('.mnav-links')];
    const secs = [...conteudo.querySelectorAll('.msec')];
    const unidades = [...conteudo.querySelectorAll('.mi')];
    const busca = document.querySelector('.mtools input');
    const filtros = [...document.querySelectorAll('.mfilters button')];
    const vazio = conteudo.querySelector('.menu-empty');
    const info = conteudo.querySelector('.msearch-info');
    const normal = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    let grupo = 'cozinha';
    let filtro = '';

    unidades.forEach((u) => {
      const cat = u.closest('.cat');
      const titulo = cat ? cat.querySelector('.cat-title').textContent : '';
      const sec = u.closest('.msec').querySelector('h2').textContent;
      u.dataset.q = normal(`${sec} ${titulo} ${u.textContent}`);
    });

    const celular = matchMedia('(max-width: 860px)');
    const irPara = (el, suave = true) => {
      const y = el.getBoundingClientRect().top + scrollY;
      // no celular, ao descer o cabeçalho some e só a barra de seções fica no topo
      const desce = y - nav.offsetHeight > scrollY;
      const desloc = (celular.matches && desce ? 0 : header.offsetHeight) + nav.offsetHeight - 2;
      scrollTo({ top: y - desloc, behavior: suave && !reduce ? 'smooth' : 'instant' });
    };

    const aplicar = () => {
      const q = normal(busca.value.trim());
      const buscando = Boolean(q || filtro);
      let total = 0;
      unidades.forEach((u) => {
        const okBusca = !q || u.dataset.q.includes(q);
        const okFiltro = !filtro || (u.dataset.tags || '').split(' ').includes(filtro);
        u.hidden = !(okBusca && okFiltro);
      });
      // conta cada prato uma vez: o destaque só conta se o prato não aparece também na lista
      unidades.forEach((u) => { if (!u.hidden && !u.classList.contains('feature')) total++; });
      unidades.forEach((u) => {
        if (u.hidden || !u.classList.contains('feature')) return;
        const naLista = unidades.some((x) => !x.hidden && !x.classList.contains('feature') && x.dataset.n === u.dataset.n);
        if (!naLista) total++;
      });
      secs.forEach((sec) => {
        let temAlgo = false;
        sec.querySelectorAll('.cat').forEach((c) => {
          c.hidden = !c.querySelector('.mi:not([hidden])');
          if (!c.hidden) temAlgo = true;
        });
        const f = sec.querySelector('.features');
        if (f) f.hidden = !f.querySelector('.mi:not([hidden])');
        sec.hidden = !temAlgo && !(f && !f.hidden);
        // na busca as duas partes aparecem; sem busca, só a parte escolhida
        sec.classList.toggle('is-off', !buscando && sec.dataset.group !== grupo);
      });
      grupos.forEach((g) => g.classList.toggle('is-on', g.dataset.group === grupo));
      nav.querySelectorAll('.mnav-links a').forEach((a) => { a.hidden = document.querySelector(a.hash).hidden; });
      vazio.hidden = total > 0;
      info.hidden = !buscando || total === 0;
      info.textContent = `${total} ${total === 1 ? 'item encontrado' : 'itens encontrados'}`;
      conteudo.classList.toggle('is-searching', buscando);
    };

    const trocarGrupo = (g) => {
      grupo = g;
      abas.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.group === g)));
      aplicar();
    };
    abas.forEach((b) => b.addEventListener('click', () => {
      // decide antes da troca, enquanto a altura da página ainda é a da parte anterior:
      // se a barra já está presa no topo, o visitante está dentro do cardápio
      const dentro = conteudo.getBoundingClientRect().top < header.offsetHeight + nav.offsetHeight;
      trocarGrupo(b.dataset.group);
      const primeira = secs.find((x) => x.dataset.group === grupo && !x.hidden);
      if (primeira && dentro) irPara(primeira, false);
    }));
    busca.addEventListener('input', aplicar);
    filtros.forEach((b) => b.addEventListener('click', () => {
      filtro = b.dataset.filter;
      filtros.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      aplicar();
    }));
    conteudo.querySelector('[data-clear]').addEventListener('click', () => {
      busca.value = '';
      filtros[0].click();
    });

    nav.querySelectorAll('.mnav-links a').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      irPara(document.querySelector(a.hash));
      history.replaceState(null, '', a.hash);
    }));

    // Link direto (#tabuas, #gins...): abre a parte certa e rola até lá
    const abrirHash = () => {
      const alvo = location.hash && document.querySelector(location.hash);
      if (!alvo || !alvo.closest('.msec')) return;
      trocarGrupo(alvo.closest('.msec').dataset.group);
      irPara(alvo, false);
    };
    aplicar();
    if (location.hash) addEventListener('load', abrirHash);
    addEventListener('hashchange', abrirHash);

    const espiao = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        nav.querySelectorAll('.mnav-links a').forEach((a) => {
          const ativo = a.hash === `#${e.target.id}`;
          a.classList.toggle('is-active', ativo);
          if (ativo) {
            const barra = a.parentElement;
            barra.scrollTo({ left: a.offsetLeft - barra.offsetLeft - barra.clientWidth / 2 + a.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
          }
        });
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    secs.forEach((x) => espiao.observe(x));
  }

  // Galeria: foto ampliada
  const caixa = document.querySelector('.lightbox');
  const caixaImg = caixa && caixa.querySelector('img');
  if (caixa) document.querySelectorAll('.gallery-grid a').forEach((a) => a.addEventListener('click', (e) => {
    if (!caixa.showModal) return;
    e.preventDefault();
    const img = a.querySelector('img');
    caixaImg.src = a.href;
    caixaImg.alt = img.alt;
    caixa.showModal();
  }));
  if (caixa) caixa.addEventListener('click', (e) => { if (e.target !== caixaImg) caixa.close(); });
})();
