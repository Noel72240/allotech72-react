const QUALITIES = [
  { title: 'Origine constructeur', text: 'Pièce du fabricant du téléphone. Affichage, couleurs et luminosité sont ceux prévus pour le modèle. Elle n’est proposée que si elle est réellement disponible pour ce modèle, et le devis le dit avant la réparation.' },
  { title: 'Service Pack', text: 'Ensemble préparé pour le service après-vente, souvent proche de la pièce d’origine. La disponibilité dépend du modèle. Elle n’est pas promise d’avance.' },
  { title: 'Compatible', text: 'Pièce prévue pour fonctionner sur le modèle, fabriquée par un autre fournisseur. Le prix est en général plus bas. La qualité d’affichage, la luminosité et la durabilité varient selon le fournisseur. Une pièce compatible n’est pas une mauvaise pièce par principe : le devis précise ce qui est proposé.' },
  { title: 'Compatible premium', text: 'Compatible de meilleure facture, souvent plus proche de l’origine en luminosité et en couleurs, pour un prix intermédiaire. Là encore, seulement si cette option existe pour le modèle.' },
  { title: 'LCD', text: 'Écran à cristaux liquides avec un rétroéclairage. Image correcte, luminosité et contrastes souvent inférieurs à un OLED. Consommation un peu plus élevée.' },
  { title: 'OLED', text: 'Chaque pixel s’éclaire seul. Noirs plus profonds, meilleurs contrastes et couleurs. Technologie d’origine de beaucoup de smartphones récents.' },
  { title: 'Soft OLED', text: 'OLED souple, proche des écrans d’origine récents. Bonne fidélité et bonne luminosité lorsque la dalle est de qualité. Le devis indique si cette dalle est celle retenue.' },
  { title: 'Hard OLED', text: 'OLED sur support plus rigide. Affichage OLED, parfois une intégration ou une épaisseur différentes du souple. Le choix se fait modèle par modèle, sans garantie qu’il soit en stock.' },
]

export default function PartQualities() {
  return (
    <section className="part-qualities">
      <div className="stag">Comprendre les pièces</div>
      <h2>Qualités de <span className="c">pièces</span></h2>
      <div className="div-line" />
      <p className="sub">
        Ces familles décrivent les différences habituelles. ALLOTECH72 ne garantit pas qu’une qualité précise est disponible tant que le devis ne l’a pas confirmée pour votre modèle.
      </p>
      <div className="part-qualities__grid">
        {QUALITIES.map((item) => (
          <article key={item.title}>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
      <h3>Batterie et messages après réparation</h3>
      <p>
        Une batterie de remplacement restaure en général l’autonomie, sans reproduire à l’identique l’usure future d’une batterie neuve d’origine. Selon le téléphone, un message peut indiquer que la pièce n’est pas reconnue comme d’origine, ou que l’état de santé n’est plus affiché. Ce message n’empêche pas forcément le téléphone de fonctionner. Il est expliqué avant le remplacement lorsque le modèle est connu pour l’afficher.
      </p>
    </section>
  )
}
