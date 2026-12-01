// Kroky objednávky – vždy vidno, kde som a čo ešte príde (MH-06).

const STEPS = ['Košík', 'Dodacie údaje', 'Doprava a platba', 'Súhrn a objednanie'];

export default function Steps({ current }) {
  return (
    <ol className="steps" aria-label="Kroky objednávky">
      {STEPS.map((s, i) => (
        <li key={s} className={i === current ? 'cur' : i < current ? 'done' : ''} aria-current={i === current ? 'step' : undefined}>
          <span className="step-n">{i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}
