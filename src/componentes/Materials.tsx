import { useMemo, useState } from "react";
import fotoPrincipal from '../assets/mayConcept.jpeg'; 
import fotoCima from '../assets/aldenoraFlores.jpeg';
import fotoBaixo from '../assets/artursmartphone.jpeg';

type GalleryFilter = "Todas" | "Papel" | "Kraft" | "Plástico";

const galleryItems = [
  { image: fotoPrincipal, name: "May Concept", material: "Papel", alt: "Sacola de papel personalizada May Concept" },
  { image: fotoCima, name: "Eleonora Flores", material: "Papel", alt: "Sacola de papel personalizada Eleonora Flores" },
  { image: fotoBaixo, name: "Artur Smartphones", material: "Plástico", alt: "Sacola plástica personalizada Artur Smartphones" },
];

export default function Materials() {
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>("Todas");
  const filters: GalleryFilter[] = ["Todas", "Papel", "Kraft", "Plástico"];
  const visibleItems = useMemo(
    () => activeFilter === "Todas"
      ? galleryItems
      : galleryItems.filter((item) => item.material === activeFilter),
    [activeFilter]
  );

  return (
    <section className="container materials-section" id="galeria">
      <div className="gallery-heading">
        <div>
          <h2>Galeria e referências</h2>
          <p>Trabalhos entregues para marcas de diferentes segmentos.</p>
        </div>
        <div className="gallery-filters" aria-label="Filtrar galeria">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`gallery-filter ${activeFilter === filter ? "is-active" : ""}`}
              onClick={() => setActiveFilter(filter)}
              aria-pressed={activeFilter === filter}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="gallery-grid">
        {visibleItems.map((item) => (
          <article className="gallery-card" key={item.name}>
            <div className="gallery-card__image">
              <img src={item.image} alt={item.alt} />
            </div>
            <p>
              <strong>{item.name}</strong>
              <span> · {item.material.toLowerCase()}</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
