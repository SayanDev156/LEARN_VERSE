import React from 'react';

function BrandMark({ href = '/', compact = false }) {
  const className = `brand-mark${compact ? ' brand-mark--compact' : ''}`;
  const content = (
    <>
      <span className="brand-mark__icon" aria-hidden="true">
        <span />
        <span />
      </span>
      <span className="brand-mark__text">
        <strong>LearnVerse</strong>
        <small>Learning Studio</small>
      </span>
    </>
  );

  if (href) {
    return (
      <a className={className} href={href} aria-label="LearnVerse Learning Studio home">
        {content}
      </a>
    );
  }

  return <div className={className}>{content}</div>;
}

export default BrandMark;