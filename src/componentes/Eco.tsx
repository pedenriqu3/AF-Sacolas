import fotoProducao from "../assets/mayConcept.jpeg";

export default function Eco() {
  return (
    <section className="container eco" id="sobre">
      <div className="eco-copy">
        <h2>AF Sacolas para sua marca</h2>
        <p>
          Criamos sacolas personalizadas para empresas, eventos e ações promocionais, com acabamento profissional e visual pensado para valorizar a sua marca.
        </p>

        <ul className="eco-list">
          <li>Personalização de cores e modelos</li>
          <li>Acabamento pensado para apresentação da marca</li>
          <li>Produção sob medida para sua necessidade</li>
        </ul>
      </div>

      <div className="eco-image card">
        <img
          src={fotoProducao}
          width="300"
          alt="Sacolas personalizadas produzidas para uma marca"
        />
      </div>
    </section>
  );
}
