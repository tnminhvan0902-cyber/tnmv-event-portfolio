import {createContext, useContext, useRef, useState, type ComponentPropsWithoutRef, type Dispatch, type ElementType, type PointerEvent, type ReactNode, type SetStateAction} from 'react';
import {cn} from '../../lib/utils.ts';

// Adapted from the Aceternity UI 3D Card supplied for the TBA project cards.
const MouseEnterContext = createContext<[boolean, Dispatch<SetStateAction<boolean>>] | undefined>(undefined);
const tiltQuery = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export function useMouseEnter() {
  const context = useContext(MouseEnterContext);
  if (!context) throw new Error('useMouseEnter must be used within a CardContainer');
  return context;
}

export function CardContainer({children, className, containerClassName}: {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}) {
  const card = useRef<HTMLDivElement>(null);
  const hover = useState(false);
  const [hovered, setHover] = hover;

  function reset() {
    setHover(false);
    if (card.current) card.current.style.transform = '';
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!card.current || event.pointerType !== 'mouse' || !matchMedia(tiltQuery).matches) return;
    // Measure the stationary wrapper so the rotation never moves its own hit area.
    const {left, top, width, height} = event.currentTarget.getBoundingClientRect();
    const angle = (value: number) => Math.max(-8, Math.min(8, value * 16));
    const x = angle((event.clientX - left) / width - .5);
    const y = angle((event.clientY - top) / height - .5);
    card.current.style.transform = `rotateX(${-y}deg) rotateY(${x}deg)`;
    if (!hovered) setHover(true);
  }

  return (
    <MouseEnterContext.Provider value={hover}>
      <div className={cn('py-20 flex items-center justify-center', containerClassName)}
        style={{perspective: '1000px'}}
        onPointerMove={move}
        onPointerLeave={reset}
        onPointerCancel={reset}>
        <div ref={card}
          className={cn('flex items-center justify-center relative transition-transform duration-200 ease-linear motion-reduce:transform-none!', className)}
          style={{transformStyle: 'preserve-3d'}}>
          {children}
        </div>
      </div>
    </MouseEnterContext.Provider>
  );
}

export function CardBody({children, className}: {children: ReactNode; className?: string}) {
  return <div className={cn('h-96 w-96 [transform-style:preserve-3d] [&>*]:[transform-style:preserve-3d]', className)}>{children}</div>;
}

type CardItemProps<T extends ElementType> = {
  as?: T;
  translateX?: number | string;
  translateY?: number | string;
  translateZ?: number | string;
  rotateX?: number | string;
  rotateY?: number | string;
  rotateZ?: number | string;
} & ComponentPropsWithoutRef<T>;

export function CardItem<T extends ElementType = 'div'>({
  as, children, className, style, translateX = 0, translateY = 0, translateZ = 0,
  rotateX = 0, rotateY = 0, rotateZ = 0, ...props
}: CardItemProps<T>) {
  const Tag: ElementType = as ?? 'div';
  const [hovered] = useMouseEnter();
  const transform = hovered
    ? `translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`
    : undefined;
  return (
    <Tag {...props}
      className={cn('w-fit transition-transform duration-200 ease-linear motion-reduce:transform-none!', className)}
      style={{...style, transform}}>
      {children}
    </Tag>
  );
}
