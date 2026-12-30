/** Formats seconds as hh:mm:ss. */
export function formatTime(seconds: number): string {
    return [seconds / 3600, seconds % 3600 / 60, seconds % 60]
        .map(part => String(Math.floor(part)).padStart(2, '0'))
        .join(':');
}
