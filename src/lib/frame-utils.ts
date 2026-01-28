import fs from 'fs';
import path from 'path';

export interface AnimationFrame {
    src: string;
    delay: number;
}

export function getAnimationFrames(): AnimationFrame[] {
    const framesDirectory = path.join(process.cwd(), 'public/frames');

    if (!fs.existsSync(framesDirectory)) {
        console.warn('Frames directory not found:', framesDirectory);
        return [];
    }

    const fileNames = fs.readdirSync(framesDirectory);

    const frames = fileNames
        .filter((fileName) => fileName.endsWith('.webp'))
        .map((fileName) => {
            // Expected format: frame_<sequence>_delay_<ms>.webp OR frame_<sequence>_delay-<seconds>s.webp
            // Example: frame_001_delay_16.webp OR frame_000_delay-0.04s.webp

            const parts = fileName.split('_');
            // parts[0] = "frame", parts[1] = sequence, parts[2] = rest

            if (parts.length < 3) return null;

            const sequence = parseInt(parts[1], 10);
            let delay = 16; // default fallback

            // Handle "delay-0.04s.webp" or "delay_16.webp"
            const lastPart = parts[parts.length - 1]; // "delay-0.04s.webp" or "16.webp" (if 4 parts)

            if (fileName.includes('delay-')) {
                // Format: ..._delay-0.04s.webp
                const delayString = lastPart.replace('delay-', '').replace('.webp', '');
                if (delayString.endsWith('s')) {
                    const seconds = parseFloat(delayString.replace('s', ''));
                    delay = Math.round(seconds * 1000);
                } else {
                    delay = parseInt(delayString, 10);
                }
            } else if (parts.length >= 4 && parts[2] === 'delay') {
                // Format: ..._delay_16.webp
                const delayPart = parts[3].split('.')[0];
                delay = parseInt(delayPart, 10);
            }

            if (isNaN(sequence) || isNaN(delay)) return null;

            return {
                src: `/frames/${fileName}`,
                delay,
                sequence
            };
        })
        .filter((frame): frame is { src: string; delay: number; sequence: number } => frame !== null)
        .sort((a, b) => a.sequence - b.sequence)
        .map(({ src, delay }) => ({ src, delay }));

    return frames;
}
