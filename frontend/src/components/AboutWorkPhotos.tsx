import {useRef, useState, type CSSProperties} from 'react';
import {motion} from 'motion/react';
import {RotateCcw} from 'lucide-react';
import {translateText as t} from '../i18n/translate.ts';

const workPhotos = [
  {file: '01-backstage-preparation.webp', width: 480, height: 720, x: 6, y: 10, angle: -7, alt: 'Event staff member by a backstage doorway'},
  {file: '02-venue-team-balcony.webp', width: 720, height: 480, x: 33, y: 5, angle: 4, alt: 'Five event team members on an auditorium balcony'},
  {file: '03-event-control-area.webp', width: 720, height: 478, x: 57, y: 59, angle: -5, alt: 'Event staff at a technical desk inside an auditorium'},
  {file: '04-team-communication.webp', width: 480, height: 720, x: 29, y: 44, angle: 7, alt: 'Conversation at an event venue'},
  {file: '05-event-venue-portrait.webp', width: 720, height: 480, x: 65, y: 21, angle: -4, alt: 'Person wearing an event lanyard in an auditorium'},
];

export function AboutWorkPhotos() {
  const bounds = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState<string>();
  const [reset, setReset] = useState(0);

  return <div className="about-work-photos" role="group" aria-label={t('Photos from event work')}>
    <div className="about-work-stage">
      <div className="about-work-bounds" ref={bounds}>
        {workPhotos.map(({file, width, height, x, y, angle, alt}) => (
          <motion.button
            key={`${reset}-${file}`}
            type="button"
            className="about-work-photo"
            data-orientation={height > width ? 'portrait' : 'landscape'}
            drag
            dragConstraints={bounds}
            dragMomentum={false}
            dragElastic={0}
            onPointerDown={() => setFront(file)}
            onFocus={() => setFront(file)}
            onClick={() => setFront(file)}
            style={{left: `${x}%`, top: `${y}%`, zIndex: front === file ? 2 : 1, '--work-photo-angle': `${angle}deg`} as CSSProperties}
          >
            <span><img src={`/media/about/work/${file}`} alt={t(alt)} width={width} height={height} loading="lazy" decoding="async" draggable={false}/></span>
          </motion.button>
        ))}
      </div>
    </div>
    <div className="about-work-controls">
      <p>{t('Drag the photos to rearrange them.')}</p>
      <button type="button" onClick={() => { setReset(reset + 1); setFront(undefined); }}><RotateCcw size={14} aria-hidden="true" />{t('Reset photos')}</button>
    </div>
  </div>;
}
