import { useEffect, useRef, useState } from 'react';

interface Frame {
    src: string;
    delay: number;
}

export function useFrameAnimation(frames: Frame[]) {
    const [isLoaded, setIsLoaded] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);
    const requestRef = useRef<number>(0);
    const previousTimeRef = useRef<number>(0);
    const frameIndexRef = useRef<number>(0);
    const framesRef = useRef<Frame[]>(frames);

    // Update refs if frames change (though usually they won't in this context)
    useEffect(() => {
        framesRef.current = frames;
    }, [frames]);

    // Preload images
    useEffect(() => {
        if (!frames.length) return;

        let loadedCount = 0;
        const totalFrames = frames.length;
        const images: HTMLImageElement[] = []; // Keep references to prevent GC

        const checkLoaded = () => {
            loadedCount++;
            if (loadedCount === totalFrames) {
                setIsLoaded(true);
            }
        };

        frames.forEach((frame) => {
            const img = new Image();
            img.src = frame.src;
            img.onload = checkLoaded;
            img.onerror = checkLoaded; // Count errors as loaded to not block
            images.push(img);
        });

        return () => {
            // Cleanup not strictly necessary for Image constructor but good practice
            images.forEach(img => {
                img.onload = null;
                img.onerror = null;
            });
        };
    }, [frames]);

    // Animation Loop
    const animate = (time: number) => {
        if (previousTimeRef.current !== undefined) {
            if (!imgRef.current || framesRef.current.length === 0) return;

            const currentFrameIndex = frameIndexRef.current;
            const currentFrame = framesRef.current[currentFrameIndex];
            const deltaTime = time - previousTimeRef.current;

            if (deltaTime >= currentFrame.delay) {
                // Advance frame
                const nextIndex = (currentFrameIndex + 1) % framesRef.current.length;
                frameIndexRef.current = nextIndex;

                // Update DOM directly for performance without React render cycle
                imgRef.current.src = framesRef.current[nextIndex].src;

                // Reset timer, preserving overshoot for smooth timing
                previousTimeRef.current = time - (deltaTime % currentFrame.delay);
            }
        } else {
            previousTimeRef.current = time;
        }
        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        if (!isLoaded || !frames.length) return;

        // Start loop
        requestRef.current = requestAnimationFrame((time) => {
            previousTimeRef.current = time;
            requestRef.current = requestAnimationFrame(animate);
        });

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [isLoaded, frames]);

    return { imgRef, isLoaded };
}
