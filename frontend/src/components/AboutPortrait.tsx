import React from 'react';

export function AboutPortrait() {
  return (
    <figure className="about-portrait">
      <img
        src="./media/about/portrait_gallery_dark.webp"
        width={2048}
        height={1376}
        fetchPriority="high"
        alt="Portrait of Trần Như Minh Vân in a dimly lit gallery."
      />
    </figure>
  );
}
