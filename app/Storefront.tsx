/* eslint-disable @next/next/no-html-link-for-pages */
"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import catalog from "@/data/products.json";
import AboutScrollStory from "./about/AboutScrollStory";

type Category = "camisetas" | "suplementos" | "maquinas";
type Product = {
  id: string;
  name: string;
  category: Category;
  label: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  badge?: string;
  sizes?: string[];
};
type CartLine = { productId: string; size: string | null; quantity: number };

const products = catalog as Product[];
const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const filters: { id: "todas" | Category; label: string }[] = [
  { id: "todas", label: "Todos" },
  { id: "camisetas", label: "Camisas" },
  { id: "suplementos", label: "Suplementação" },
  { id: "maquinas", label: "Máquinas" },
];

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 8h14l1 13H4L5 8Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return open ? <CloseIcon /> : (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function ProductCard({
  product,
  onAdd,
}: {
  product: Product;
  onAdd: (product: Product, size: string | null) => void;
}) {
  const [size, setSize] = useState(product.sizes?.[1] ?? "");
  const isClothing = Boolean(product.sizes?.length);

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 700px) 88vw, (max-width: 1100px) 42vw, 24vw"
          className="product-image"
          unoptimized
        />
        <span className="product-tag">{product.badge ?? product.label}</span>
        <span className="product-image-mark">MP / 01</span>
      </div>
      <div className="product-info">
        <div className="product-kicker">{product.label}</div>
        <div className="product-title-row">
          <h3>{product.name}</h3>
          <span className="product-price">{brl.format(product.price)}</span>
        </div>
        <p className="product-description">{product.description}</p>
        <div className="product-buy-row">
          {isClothing ? (
            <label className="size-picker">
              <span>Tamanho</span>
              <select value={size} onChange={(event) => setSize(event.target.value)} aria-label={`Tamanho de ${product.name}`}>
                {product.sizes?.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          ) : (
            <span className="demo-stock"><span className="stock-dot" /> Disponível</span>
          )}
          <button className="add-button" onClick={() => onAdd(product, isClothing ? size : null)} aria-label={`Adicionar ${product.name} ao carrinho`}>
            <span>Adicionar</span><span className="add-plus">+</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Storefront({ page = "home" }: { page?: "home" | "products" | "about" | "contact" | "about-story" }) {
  const [category, setCategory] = useState<"todas" | Category>("todas");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartReady, setCartReady] = useState(false);
  const [orderDone, setOrderDone] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("musclepower-cart");
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed)) setCart(parsed as CartLine[]);
        }
      } catch {
        window.localStorage.removeItem("musclepower-cart");
      }
      setCartReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (cartReady) window.localStorage.setItem("musclepower-cart", JSON.stringify(cart));
  }, [cart, cartReady]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen]);

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === "todas" || product.category === category;
    const text = `${product.name} ${product.description} ${product.label}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [category, query]);

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const cartTotal = cart.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    return sum + (product?.price ?? 0) * line.quantity;
  }, 0);

  function addToCart(product: Product, size: string | null) {
    setOrderDone(false);
    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id && line.size === size);
      if (existing) {
        return current.map((line) => line === existing ? { ...line, quantity: line.quantity + 1 } : line);
      }
      return [...current, { productId: product.id, size, quantity: 1 }];
    });
  }

  function updateQuantity(line: CartLine, change: number) {
    setCart((current) => current.flatMap((item) => {
      if (item.productId !== line.productId || item.size !== line.size) return [item];
      const quantity = item.quantity + change;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }));
  }

  function removeFromCart(line: CartLine) {
    setCart((current) => current.filter((item) => item.productId !== line.productId || item.size !== line.size));
  }

  function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.reset();
    setContactSent(true);
  }

  function finishOrder() {
    if (!cart.length) return;
    setCart([]);
    setOrderDone(true);
  }

  const cartContents = cart.map((line) => ({
    line,
    product: products.find((item) => item.id === line.productId),
  })).filter((item): item is { line: CartLine; product: Product } => Boolean(item.product));

  return (
    <>
      <div className="announcement-bar">
        <span>Muscle Power <b>—</b> vestir o ritmo de quem não para.</span>
        <a href="/products">Explorar coleção <span aria-hidden="true">↗</span></a>
      </div>

      <header className="site-header">
        <a href="/" className="brand-lockup" aria-label="Muscle Power, início">
          <span className="brand-mark">M<span>P</span></span>
          <span className="brand-name">MUSCLE<span>POWER</span></span>
        </a>
        <nav className={`main-nav ${mobileOpen ? "is-open" : ""}`} aria-label="Navegação principal">
          <a href="/" onClick={() => setMobileOpen(false)}>Início</a>
          <a href="/products" onClick={() => setMobileOpen(false)}>Produtos</a>
          <a href="/about" onClick={() => setMobileOpen(false)}>Sobre nós</a>
          <a href="/contact" onClick={() => setMobileOpen(false)}>Contatos</a>
        </nav>
        <div className="header-actions">
          <button className="cart-trigger" onClick={() => setCartOpen(true)} aria-label={`Abrir carrinho, ${cartCount} itens`}>
            <BagIcon /><span className="cart-label">Carrinho</span><span className="cart-count">{cartCount}</span>
          </button>
          <button className="mobile-menu-trigger" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={mobileOpen}>
            <MenuIcon open={mobileOpen} />
          </button>
        </div>
      </header>

      <main data-page={page}>
        <section className="hero-section" id="inicio" aria-label="Promoção Muscle Power">
          <div className="hero-banner">
            <Image
              src="/images/banner-muscle-power.jpg"
              alt="Campanha Muscle Power: mega queima de estoque, 50% off e peças de alta performance"
              fill
              priority
              sizes="100vw"
              className="hero-image"
              unoptimized
            />
          </div>
          <div className="hero-underbar">
            <div>
              <p className="eyebrow"><span className="lime-line" /> MOVE NO SEU RITMO</p>
              <h1>Feita para o treino.<br /><em>Pronta para o resto.</em></h1>
            </div>
            <div className="hero-cta-block">
              <p>Do primeiro movimento ao último set — encontre seu próximo uniforme.</p>
              <a className="button button-lime" href="/products">Conhecer coleção <ArrowIcon /></a>
            </div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Diferenciais Muscle Power">
          <div><span className="strip-num">01</span><span>Performance que respira</span></div>
          <div><span className="strip-num">02</span><span>Modelagens para o seu movimento</span></div>
          <div><span className="strip-num">03</span><span>Feito com atenção em cada ponto</span></div>
          <div className="strip-end">BUILT FOR THE LONG RUN <span>↗</span></div>
        </section>

        <section className="catalog-section section-pad" id="produtos">
          <div className="section-heading catalog-heading">
            <div>
              <p className="eyebrow"><span className="lime-line" /> SHOP / 001</p>
              <h2>Seu treino.<br /><em>Seu uniforme.</em></h2>
            </div>
            <p className="section-intro">Peças e equipamentos escolhidos para acompanhar a sua evolução, dentro e fora da academia.</p>
          </div>

          <div className="catalog-controls">
            <div className="filter-list" role="group" aria-label="Filtrar produtos por categoria">
              {filters.map((filter) => (
                <button key={filter.id} className={`filter-pill ${category === filter.id ? "active" : ""}`} onClick={() => setCategory(filter.id)} aria-pressed={category === filter.id}>
                  {filter.label}<span>{filter.id === "todas" ? products.length : products.filter((item) => item.category === filter.id).length}</span>
                </button>
              ))}
            </div>
            <label className="search-field">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar no catálogo" aria-label="Buscar produtos" />
            </label>
          </div>

          {visibleProducts.length ? (
            <div className="product-grid">
              {visibleProducts.map((product) => <ProductCard key={product.id} product={product} onAdd={addToCart} />)}
            </div>
          ) : (
            <div className="empty-results"><span>0{category === "todas" ? "0" : "1"}</span><p>Nenhum produto encontrado. Tente outra busca ou categoria.</p></div>
          )}
          <div className="catalog-footnote"><span>* Preços e itens adicionais são demonstrativos.</span><span>EXPLORE / MUSCLE POWER <span aria-hidden="true">↗</span></span></div>
        </section>

        <section className="collection-callout">
          <div className="callout-left">
            <p className="eyebrow"><span className="lime-line" /> TWO FITS. ONE MINDSET.</p>
            <h2>Escolha o caimento.<br /><em>Leve a atitude.</em></h2>
          </div>
          <div className="fit-card fit-slim">
            <div className="fit-number">01 / MOVE</div>
            <h3>Slim Fit</h3>
            <p>Leveza e respirabilidade para acompanhar cada repetição e cada quilômetro.</p>
            <a href="/products" onClick={() => setCategory("camisetas")}>Explorar Slim Fit <ArrowIcon /></a>
          </div>
          <div className="fit-card fit-oversized">
            <div className="fit-number">02 / FLOW</div>
            <h3>Oversized</h3>
            <p>Caimento amplo, tecido encorpado e conforto sem pedir licença.</p>
            <a href="/products" onClick={() => setCategory("camisetas")}>Explorar Oversized <ArrowIcon /></a>
          </div>
        </section>

        <section className="about-section section-pad" id="sobre">
          <div className="about-copy">
            <p className="eyebrow"><span className="lime-line" /> NOSSA HISTÓRIA / MP</p>
            <h2>Mais que<br />equipamento.<br /><em>Uma forma de evoluir.</em></h2>
            <p className="about-lead">A Muscle Power nasceu conectada ao movimento e ao cuidado com os recursos usados para produzir. A sustentabilidade faz parte da conversa desde o começo: qualidade, durabilidade e escolhas mais conscientes em cada etapa.</p>
            <p className="about-body">A jornada cresceu junto com quem treina. Primeiro, máquinas para montar espaços de força. Depois, suplementação para apoiar a rotina. Agora, roupas esportivas próprias — com atenção especial às costuras, aos materiais e à experiência de quem veste.</p>
            <a className="text-link" href="/contact">Conheça a Muscle Power <ArrowIcon /></a>
          </div>
          <div className="brand-timeline"><div className="shirt-story"><div className="shirt-silhouette" aria-label="Camisa Muscle Power">MP</div><p>CONSTRUÍDA PARA O MOVIMENTO</p></div>
            <div className="timeline-label">A EVOLUÇÃO DA MARCA <span>→</span></div>
            <article className="timeline-item">
              <span className="timeline-index">01</span><div><span className="timeline-phase">A BASE</span><h3>Máquinas de treino</h3><p>Estrutura e resistência para transformar esforço em movimento.</p></div><span className="timeline-arrow">↗</span>
            </article>
            <article className="timeline-item">
              <span className="timeline-index">02</span><div><span className="timeline-phase">O SUPORTE</span><h3>Suplementação</h3><p>Produtos para acompanhar os objetivos de cada rotina.</p></div><span className="timeline-arrow">↗</span>
            </article>
            <article className="timeline-item">
              <span className="timeline-index">03</span><div><span className="timeline-phase">A EXPRESSÃO</span><h3>Roupas esportivas</h3><p>Slim Fit e Oversized, com caimento e construção para diferentes treinos.</p></div><span className="timeline-arrow">↗</span>
            </article>
            <div className="timeline-note"><span className="note-star">✳</span><p>Durabilidade também é uma escolha sustentável: vestir bem, usar mais, descartar menos.</p></div>
          </div>
        </section>

        <section className="campaign-section section-pad" aria-labelledby="campaign-title">
          <div className="campaign-header">
            <div><p className="eyebrow"><span className="lime-line" /> BASTIDORES / BLACK FRIDAY</p><h2 id="campaign-title">Crescer com<br /><em>quem faz acontecer.</em></h2></div>
            <p className="campaign-intro">Na Black Friday, a demanda estimada subiu cerca de 200% enquanto a equipe manteve o mesmo tamanho. Para responder ao pico sem uma contratação temporária, a proposta foi atrelar um adicional igualitário a metas de produção coletiva — valorizando a equipe sem perder de vista a qualidade.</p>
          </div>
          <div className="campaign-metrics">
            <div className="metric-card metric-highlight"><span className="metric-label">ALTA DE DEMANDA</span><strong>~200<span>%</span></strong><p>na intensidade da linha durante a campanha.</p></div>
            <div className="metric-card"><span className="metric-label">EQUIPE DE PRODUÇÃO</span><strong>250</strong><p>funcionários participam do incentivo universal.</p></div>
            <div className="metric-card"><span className="metric-label">A CADA 5.000 PEÇAS</span><strong>R$ 50</strong><p>de adicional por pessoa, quando a meta coletiva é atingida.</p></div>
            <div className="metric-card"><span className="metric-label">CUSTO DA META / EQUIPE</span><strong>R$ 12.500</strong><p>adicional total para a fábrica a cada meta batida.</p></div>
          </div>
          <div className="result-panel">
            <div className="result-copy"><span className="metric-label">RESULTADO APRESENTADO</span><h3>Vender mais.<br /><em>Reconhecer quem produz.</em></h3><p>Simulação com os números fornecidos para o trabalho. A comparação com contratações é qualitativa: o reforço temporário seria desnecessário após o pico da Black Friday.</p></div>
            <div className="result-numbers">
              <div><span>96.000 peças × R$ 65</span><strong>R$ 6.240.000</strong></div>
              <div><span>Custo de produção: 96.000 × R$ 32</span><strong>− R$ 3.072.000</strong></div>
              <div className="gross-row"><span>Lucro bruto informado</span><strong>R$ 3.168.000</strong></div>
              <div><span>Incentivos: 19 metas × R$ 12.500</span><strong>− R$ 237.500</strong></div>
              <div className="net-row"><span>Lucro final informado</span><strong>R$ 2.930.500</strong></div>
            </div>
          </div>
          <p className="metrics-disclaimer">Valores apresentados conforme o cenário do trabalho; demonstrativos e não auditados. O total do incentivo mostrado corresponde à diferença entre o lucro bruto e o lucro final informados.</p>
        </section>

        <section className="contact-section section-pad" id="contato">
          <div className="contact-left">
            <p className="eyebrow"><span className="lime-line" /> CONVERSA / CUSTOMER CARE</p>
            <h2>Fale com<br /><em>a equipe.</em></h2>
            <p className="contact-copy">Dúvida sobre caimento, disponibilidade ou sua próxima peça? Escreva para o atendimento demonstrativo da Muscle Power.</p>
            <div className="contact-details">
              <a href="mailto:suporte@musclepower.example"><span>E-MAIL DE SUPORTE · DEMONSTRATIVO</span>suporte@musclepower.example ↗</a>
              <a href="https://wa.me/5511999990123" target="_blank" rel="noreferrer"><span>WHATSAPP FICTÍCIO · DEMONSTRAÇÃO</span>(11) 99999-0123 ↗</a>
              <div><span>HORÁRIO DE ATENDIMENTO</span>Seg–Sex, 9h–18h</div>
            </div>
            <div className="social-links"><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://www.tiktok.com/" target="_blank" rel="noreferrer">TikTok ↗</a></div>
          </div>
          <form className="contact-form" onSubmit={submitContact} onChange={() => setContactSent(false)}>
            <p className="form-heading">ENVIE SUA MENSAGEM <span>MP / 02</span></p>
            <label>Nome<input name="name" autoComplete="name" placeholder="Como podemos chamar você?" required /></label>
            <label>E-mail<input type="email" name="email" autoComplete="email" placeholder="voce@email.com" required /></label>
            <label>Assunto<select name="subject" defaultValue="" required><option value="" disabled>Selecione um assunto</option><option>Dúvida sobre produtos</option><option>Pedido demonstrativo</option><option>Trocas e informações</option><option>Outro assunto</option></select></label>
            <label>Mensagem<textarea name="message" rows={4} placeholder="Conte um pouco mais..." required /></label>
            <button className="button button-lime form-submit" type="submit">Enviar mensagem <ArrowIcon /></button>
            <p className="form-note">Demonstração sem envio a um sistema de atendimento.</p>
            {contactSent && <p className="form-success" role="status">Mensagem registrada nesta demonstração. Em uma loja conectada, ela seguiria para o suporte.</p>}
          </form>
          <div className="contact-faq"><p className="eyebrow"><span className="lime-line" /> DÚVIDAS FREQUENTES</p><h2>Antes de chamar.</h2><details><summary>Como escolher o tamanho?</summary><p>Confira as medidas da peça e compare com uma camiseta que vista bem.</p></details><details><summary>Qual é o prazo de envio?</summary><p>Esta loja é demonstrativa. Em uma loja ativa, o prazo aparece no checkout.</p></details><details><summary>Como solicitar uma troca?</summary><p>Entre em contato com a equipe e informe seu pedido e o motivo da solicitação.</p></details></div>
        </section>
      </main>
      {page === "about-story" && <AboutScrollStory />}

      <footer className="site-footer">
        <a href="/" className="brand-lockup footer-brand" aria-label="Muscle Power, voltar ao início"><span className="brand-mark">M<span>P</span></span><span className="brand-name">MUSCLE<span>POWER</span></span></a>
        <p>FORÇA PARA IR ALÉM. <span>© 2026 MUSCLE POWER · LOJA DEMONSTRATIVA</span></p>
        <a className="back-top" href="/">Voltar ao topo ↑</a>
      </footer>

      {cartOpen && (
        <div className="drawer-layer">
          <button className="drawer-shade" aria-label="Fechar carrinho" onClick={() => setCartOpen(false)} />
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrinho de compras">
            <div className="drawer-header"><div><p className="eyebrow"><span className="lime-line" /> SEU PEDIDO</p><h2>Carrinho <span>({cartCount})</span></h2></div><button className="drawer-close" onClick={() => setCartOpen(false)} aria-label="Fechar carrinho"><CloseIcon /></button></div>
            {orderDone && <div className="order-confirmation" role="status"><span>✓</span><div><strong>Pedido demonstrativo confirmado.</strong><p>Nenhum pagamento foi processado.</p></div></div>}
            {cartContents.length ? (
              <>
                <div className="cart-lines">
                  {cartContents.map(({ line, product }) => (
                    <article className="cart-line" key={`${line.productId}-${line.size ?? "unit"}`}>
                      <div className="cart-line-image"><Image src={product.image} alt="" fill sizes="72px" unoptimized /></div>
                      <div className="cart-line-info"><div className="cart-line-title"><h3>{product.name}</h3><button onClick={() => removeFromCart(line)} aria-label={`Remover ${product.name}`}><CloseIcon /></button></div><p>{line.size ? `Tamanho ${line.size} · ` : ""}{brl.format(product.price)}</p><div className="quantity-controls"><button onClick={() => updateQuantity(line, -1)} aria-label={`Diminuir quantidade de ${product.name}`}>−</button><span>{line.quantity}</span><button onClick={() => updateQuantity(line, 1)} aria-label={`Aumentar quantidade de ${product.name}`}>+</button></div></div>
                    </article>
                  ))}
                </div>
                <div className="cart-bottom"><div className="subtotal-row"><span>Subtotal</span><strong>{brl.format(cartTotal)}</strong></div><p>Frete e pagamento não são processados nesta demonstração.</p><button className="button button-lime checkout-button" onClick={finishOrder}>Finalizar compra <ArrowIcon /></button></div>
              </>
            ) : (
              <div className="cart-empty"><div className="empty-bag"><BagIcon /></div><h3>Seu carrinho está leve.</h3><p>Escolha seus favoritos para começar.</p><button className="button button-outline" onClick={() => { setCartOpen(false); document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth" }); }}>Explorar produtos <ArrowIcon /></button></div>
            )}
            <div className="drawer-footnote">COMPRA SIMULADA / SEM PAGAMENTO</div>
          </aside>
        </div>
      )}
    </>
  );
}
