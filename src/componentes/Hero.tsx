import imagemFundo from '../assets/logoInicio.jpeg';

interface HeroProps {
  onPedidoClick?: () => void;
}

export default function Hero({ onPedidoClick }: HeroProps) {
  return (
    <>
      <section className="hero" id="inicio">
        <div className="hero-content">
          <span className="hero-eyebrow">Sob medida para a sua marca</span>
          <h1>Crie sua sacola única.</h1>
          <p>
            Unimos a precisão da indústria à alma do design sob medida para embalagens.
          </p>

          <div className="buttons">
            <a
              className="primary"
              href="/"
              onClick={(event) => {
                event.preventDefault();
                onPedidoClick?.();
              }}
            >
              Começar criação
            </a>
            <a
              className="secondary"
              href="/"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById("galeria")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              Ver galeria
            </a>
          </div>
        </div>

        <div className="hero-media">
          <img src={imagemFundo} alt="Detalhe de uma sacola personalizada AF Sacolas" className="hero-background" />
        </div>
      </section>

      <section className="steps-section" aria-labelledby="steps-title">
        <div className="steps-container">
          <h2 id="steps-title">Como funciona</h2>
          <ol className="steps-list">
            <li className="step-card">
              <span className="step-number">1</span>
              <div>
                <h3>Monte sua sacola</h3>
                <p>Escolha modelo, cores, tamanho e a aplicação da logo.</p>
              </div>
            </li>
            <li className="step-card">
              <span className="step-number">2</span>
              <div>
                <h3>Receba o orçamento</h3>
                <p>O valor chega pelo WhatsApp, sem precisar falar com ninguém.</p>
              </div>
            </li>
            <li className="step-card">
              <span className="step-number">3</span>
              <div>
                <h3>Aprove e produzimos</h3>
                <p>Com o pedido confirmado, a sacola vai para a produção.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="home-cta container" aria-labelledby="home-cta-title">
        <div>
          <h2 id="home-cta-title">Pronto para criar a sua?</h2>
        </div>
        <a
          className="action-button"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onPedidoClick?.();
          }}
        >
          Fazer pedido
        </a>
      </section>
    </>
  );
}
