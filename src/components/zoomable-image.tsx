'use client';

import { X, ZoomIn } from 'lucide-react';
import { useState, useEffect } from 'react';

interface ZoomableImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  unoptimized?: boolean;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  width?: number;
  height?: number;
  // Additional caption information
  experimentDate?: string;
  flyLine?: string;
  definition?: string;
}

export function ZoomableImage({ 
  src, 
  alt, 
  className, 
  objectFit = 'contain',
  experimentDate,
  flyLine,
  definition
}: ZoomableImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);

  const handleClick = () => {
    if (!hasError && !isLoading) {
      setIsZoomed(true);
    }
  };

  const closeZoom = () => {
    setIsZoomed(false);
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoading(false);
    console.error('Image failed to load:', src);
  };

  // Handle ESC key to close zoom
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isZoomed) {
        closeZoom();
      }
    };

    if (isZoomed) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scrolling when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isZoomed]);

  return (
    <>
      {/* Thumbnail */}
      <div 
        className="cursor-pointer group relative w-full h-full"
        onClick={handleClick}
        title="Click to zoom"
      >
        {isLoading && (
          <div className="absolute inset-0 bg-muted animate-pulse rounded flex items-center justify-center">
            <div className="text-muted-foreground text-sm">Loading...</div>
          </div>
        )}
        
        {hasError ? (
          <div className="absolute inset-0 bg-red-50 border border-red-200 rounded flex items-center justify-center">
            <div className="text-red-500 text-sm text-center px-4">
              <div>Failed to load image</div>
              <div className="text-xs mt-1 break-all">{src}</div>
            </div>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            className={`${className} transition-opacity group-hover:opacity-80 w-full h-full object-${objectFit} rounded`}
            onLoad={handleLoad}
            onError={handleError}
            style={{ 
              display: isLoading ? 'none' : 'block',
              objectFit 
            }}
          />
        )}
        
        {/* Overlay icon to indicate it's clickable */}
        {!isLoading && !hasError && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded">
            <ZoomIn className="h-8 w-8 text-white" />
          </div>
        )}
      </div>

      {/* Zoom Modal */}
      {isZoomed && (
        <div 
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-2"
          onClick={closeZoom}
        >
          {/* Close button */}
          <button
            onClick={closeZoom}
            className="absolute top-4 right-4 z-60 bg-white/20 hover:bg-white/30 text-white p-2 rounded-full transition-colors"
            title="Close (ESC)"
          >
            <X className="h-6 w-6" />
          </button>
          
          {/* Full screen image - clicks pass through to close modal */}
          <img
            src={src}
            alt={alt}
            style={{ 
              width: '98vw',
              height: '98vh',
              objectFit: 'contain',
              display: 'block',
              pointerEvents: 'none'  // Makes image non-clickable so clicks pass through
            }}
          />
          
          {/* Minimal info overlay at bottom */}
          {(alt || experimentDate || flyLine || definition) && (
            <div className="absolute bottom-2 left-2 right-2 bg-black/80 text-white p-2 rounded text-xs max-w-4xl mx-auto">
              <div className="flex items-center gap-4">
                {alt && <span className="font-medium">{alt}</span>}
                {experimentDate && <span>Date: {experimentDate}</span>}
                {flyLine && <span>Line: {flyLine}</span>}
              </div>
              {definition && <div className="mt-1 text-white/70">{definition}</div>}
            </div>
          )}
        </div>
      )}
    </>
  );
}