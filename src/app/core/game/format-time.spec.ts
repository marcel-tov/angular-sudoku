import {formatTime} from './format-time';

describe('formatTime', () => {
    it.each([
        {seconds: 0, text: '00:00:00'},
        {seconds: 59, text: '00:00:59'},
        {seconds: 3661, text: '01:01:01'},
        {seconds: 360_000, text: '100:00:00'},
    ])('formats $seconds seconds as $text', ({seconds, text}) => {
        expect(formatTime(seconds)).toBe(text);
    });
});
