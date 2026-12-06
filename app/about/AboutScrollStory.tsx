"use client";

import Image from "next/image";
import { useEffect } from "react";
import Lenis from "lenis";

const shirtAsset = "/images/oversized.jpg";
const chapters = [
  { n: "01", label: "A ORIGEM", title: "Força com\nconsciência.", copy: "A Muscle Power nasceu para acompanhar quem se movimenta, com cuidado pelos recursos usados e pelas pessoas que fazem cada produto. Qualidade e durabilidade fazem parte da nossa história desde o primeiro dia." },
  { n: "02", label: "A EVOLUÇÃO", title: "Do espaço de treino\nao seu movimento.", copy: "Começamos com máquinas de treino, ampliamos a jornada com suplementação e chegamos às roupas esportivas. Cada etapa nasceu de uma ideia simples: ajudar as pessoas a seguirem em frente." },
  { n: "03", label: "AS CAMISAS", title: "Dois caimentos.\nUma mesma energia.", copy: "A Slim Fit é leve e respirável para treinos e corridas. A Oversized tem tecido encorpado, costura reforçada e modelagem ampla para treinar ou usar no dia a dia." },
  { n: "04", label: "QUEM FAZ", title: "Crescer é crescer\njunto.", copy: "Rosana inspira nosso cuidado com cada detalhe. Nossa equipe de produção transforma esse cuidado em peças que acompanham você — com atenção à costura, à qualidade e a quem veste." },
];

export default function AboutScrollStory() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ duration: 1, smoothWheel: true });
    let raf = 0;
    const tick = (time: number) => { lenis?.raf(time); raf = requestAnimationFrame(tick); };
    if (lenis) raf = requestAnimationFrame(tick);
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); reveal.unobserve(entry.target); }
    }), { threshold: .14 });
    document.querySelectorAll(".about-story-reveal").forEach((el) => reveal.observe(el));
    let scheduled = false;
    const move = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? window.scrollY / max : 0;
        document.querySelector<HTMLElement>(".story-shirt")?.style.setProperty("--shirt-shift", `${progress * 82}px`);
        document.documentElement.style.setProperty("--story-progress", String(progress));
      });
    };
    move(); window.addEventListener("scroll", move, { passive: true });
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); reveal.disconnect(); window.removeEventListener("scroll", move); };
  }, []);

  return <div className="about-scroll-story">
    <section className="story-opening">
      <p className="story-kicker">MUSCLE POWER <span>—</span> NOSSA HISTÓRIA</p>
      <h1>FORÇA<br/><em>FEITA</em><br/>JUNTO.</h1>
      <div className="story-opening-bottom"><div><p>Uma marca construída para o movimento — e pelas pessoas que fazem cada peça.</p><div className="story-values"><span>FEITO PARA DURAR</span><span>FEITO JUNTO</span></div></div><a href="#origem">ROLE PARA DESCOBRIR <span>↓</span></a></div>
      <div className="story-shirt"><Image src={shirtAsset} alt="Camiseta esportiva preta com caimento amplo, fotografada em modelo" fill priority unoptimized sizes="(max-width: 700px) 55vw, 34vw"/></div>
      <div className="story-hero-note"><span>01 — 04</span><i/><span>QUALIDADE EM CADA PONTO</span></div>
      <span className="story-watermark">MP</span>
    </section>
    <section id="origem" className="story-intro about-story-reveal"><span className="story-kicker">01 / A NOSSA IDEIA</span><p>Não é só sobre o que vestimos.<br/><em>É sobre tudo que nos move.</em></p><span className="story-intro-note">DO PRIMEIRO TREINO AO PRÓXIMO CAPÍTULO <b>↘</b></span></section>
    <section className="story-product-rail about-story-reveal" aria-label="A evolução dos produtos Muscle Power">
      <div className="story-product-heading"><span className="story-kicker">02 / UMA JORNADA EM MOVIMENTO</span><h2>Um passo de cada vez.<br/><em>Sempre em frente.</em></h2></div>
      <article className="story-product-card story-equipment"><Image src="/images/rack.jpg" alt="Equipamentos de força da linha Muscle Power" fill unoptimized loading="eager" sizes="(max-width: 700px) 90vw, 38vw"/><span>01 / A BASE</span><strong>Máquinas de treino</strong></article>
      <article className="story-product-card story-supplement"><Image src="/images/whey.jpg" alt="Suplementação para acompanhar a rotina de treino" fill unoptimized loading="eager" sizes="(max-width: 700px) 90vw, 30vw"/><span>02 / O SUPORTE</span><strong>Suplementação</strong></article>
      <article className="story-product-card story-apparel"><Image src="/images/slim-fit.jpg" alt="Camiseta Slim Fit, leve e respirável" fill unoptimized loading="eager" sizes="(max-width: 700px) 90vw, 30vw"/><span>03 / A EXPRESSÃO</span><strong>Roupas esportivas</strong></article>
    </section>
    {chapters.map((chapter) => <section className="story-chapter about-story-reveal" key={chapter.n}><div className="story-chapter-index">{chapter.n}<span> / {chapter.label}</span></div><div><h2>{chapter.title.split("\n").map((line) => <span key={line}>{line}<br/></span>)}</h2><p>{chapter.copy}</p></div><div className="story-chapter-mark">MP<span>®</span></div></section>)}
    <section className="story-fit-row about-story-reveal"><div><span className="story-kicker">DOIS JEITOS DE SE MOVER</span><h2>Slim Fit <em>/</em> Oversized</h2><p>Leveza para acelerar. Estrutura para ficar. Encontre o caimento que acompanha o seu ritmo.</p><a href="/products">ENCONTRAR MEU CAIMENTO <span>↗</span></a></div><Image src="/images/oversized.jpg" alt="Detalhe da camiseta Oversized Muscle Power" width={1000} height={1000} unoptimized/></section>
    <section className="story-end about-story-reveal"><p className="story-kicker">O PRÓXIMO MOVIMENTO É SEU</p><h2>VISTA A SUA<br/><em>FORÇA.</em></h2><a href="/products">EXPLORAR CAMISAS <span>↗</span></a></section>
  </div>;
}
