import { Comparison, CoverArt } from './Comparison';
import type { Sample, Technique } from './TechniqueGallery';

function Book({ modules }: Sample) {
  const [item] = modules;
  return (
    <Comparison>{flat => (
      <>
        <div className="mx-auto w-40 max-w-full py-4" style={{ perspective: 640 }}>
          <div className="relative rounded-r-md bg-accent" style={flat ? undefined : {
            transform: 'rotateY(-24deg) rotateX(6deg)',
            transformStyle: 'preserve-3d',
          }}>
            {!flat && (
              <>
                <span aria-hidden className="absolute inset-y-0 left-0 w-3 rounded-l-sm bg-primary" />
                <span aria-hidden className="absolute inset-y-0 left-full w-4 origin-left border-y-4 border-primary"
                  style={{
                    transform: 'rotateY(90deg)',
                    background: 'repeating-linear-gradient(90deg,var(--card) 0 2px,var(--input) 2px 3px)',
                  }} />
              </>
            )}
            <CoverArt />
          </div>
        </div>
        <p className="text-sm font-semibold text-accent">{item.categoryName || 'No category'}</p>
        <p className="font-bold">{item.title}</p>
        <p>{item.summary}</p>
      </>
    )}</Comparison>
  );
}

export default {
  title: 'Book cover', destination: 'Explore Learning catalog', bytes: 1546,
  purpose: 'Compare the spine and edges. Both covers stay still for readability.',
  Example: Book,
} satisfies Technique;
