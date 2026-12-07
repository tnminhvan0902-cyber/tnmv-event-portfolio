import {useRef, useState, type CSSProperties} from 'react';
import {motion} from 'motion/react';
import {RotateCcw} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';

const workPhotos = [
  {file: '01-backstage-preparation.webp', width: 480, height: 720, x: -.43, y: -.46, angle: 8, layer: 2, alt: 'Event staff member by a backstage doorway'},
  {file: '02-venue-team-balcony.webp', width: 720, height: 480, x: -.02, y: -.43, angle: 7, layer: 1, alt: 'Five event team members on an auditorium balcony'},
  {file: '03-event-control-area.webp', width: 720, height: 478, x: -.36, y: -.04, angle: 5, layer: 1, alt: 'Event staff at a technical desk inside an auditorium'},
  {file: '04-team-communication.webp', width: 480, height: 720, x: -.23, y: -.24, angle: 7, layer: 4, alt: 'Conversation at an event venue'},
  {file: '05-event-venue-portrait.webp', width: 720, height: 480, x: .02, y: -.26, angle: -13, layer: 3, alt: 'Person wearing an event lanyard in an auditorium'},
];

export function AboutWorkPhotos() {
  const bounds = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState<string>();
  const [reset, setReset] = useState(0);

  return <div className="about-work-photos" role="group" aria-label={t('Photos from event work')}>
    <div className="about-work-stage">
      <div className="about-work-bounds" ref={bounds}>
        {workPhotos.map(({file, width, height, x, y, angle, layer, alt}) => (
          <motion.button
            key={`${reset}-${file}`}
            type="button"
            className="about-work-photo"
            drag
            dragConstraints={bounds}
            dragMomentum={false}
            dragElastic={0}
            onPointerDown={() => setFront(file)}
            onFocus={() => setFront(file)}
            onClick={() => setFront(file)}
            style={{zIndex: front === file ? 5 : layer, '--work-photo-x': x, '--work-photo-y': y, '--work-photo-angle': `${angle}deg`} as CSSProperties}
          >
            <span><img src={`/media/about/work/${file}`} alt={t(alt)} width={width} height={height} loading="lazy" decoding="async" draggable={false}/></span>
          </motion.button>
        ))}
      </div>
    </div>
    <div className="about-work-controls">
      <p>{t('Drag the photos to rearrange them.')}</p>
      <button type="button" onClick={() => { setReset(generation => generation + 1); setFront(undefined); }}><RotateCcw size={14} aria-hidden="true" />{t('Reset photos')}</button>
    </div>
  </div>;
}
