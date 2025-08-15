import React, { useRef, useImperativeHandle, forwardRef } from 'react';

export interface VideoPreviewRef {
  getVideoElement: () => HTMLVideoElement | null;
}

interface VideoPreviewProps {
  className?: string;
}

export const VideoPreview = forwardRef<VideoPreviewRef, VideoPreviewProps>(
  ({ className = '' }, ref) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useImperativeHandle(ref, () => ({
      getVideoElement: () => videoRef.current,
    }));

    return (
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`w-full max-h-96 bg-black rounded-xl border border-gray-700 ${className}`}
      />
    );
  }
);

VideoPreview.displayName = 'VideoPreview';