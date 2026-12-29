"""Writes the seasonal jingles: 8-bit square and triangle waves, 22050 Hz mono, standard library only.
Melodies are original or in the public domain. Run: python sounds/generate_seasons.py
"""
import os
import random
import struct
import wave

RATE = 22050
PEAK = 13500  # quieter than the game sounds: a greeting, not an alarm
NOTES = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}


def hz(name):
    return 440 * 2 ** ((NOTES[name[:-1]] + 12 * int(name[-1]) - 57) / 12)


def tone(name, seconds, shape, decay):
    count = int(RATE * seconds)
    out = []
    for i in range(count):
        envelope = min(1, i / 60) * min(1, (count - i) / 200) * (1 - decay * i / count)
        if name == '-':
            value = 0
        elif name == 'x':  # a drum hit or a burst
            value = random.uniform(-1, 1) * (1 - i / count) ** 2
        else:
            phase = (i * hz(name) / RATE) % 1
            value = (1 if phase < 0.5 else -1) * 0.7 if shape == 'square' else 4 * abs(phase - 0.5) - 1
        out.append(value * envelope)
    return out


def render(spec, step, shape='square', decay=0.6):
    """`spec` is notes separated by spaces; `C5:2` lasts two steps."""
    samples = []
    for token in spec.split():
        name, _, length = token.partition(':')
        samples += tone(name, step * float(length or 1), shape, decay)
    return samples


# id: (notes, seconds per step, wave, decay)
JINGLES = {
    'new-year': ('x x:2 C5 E5 G5 C6:3 x:2', 0.11, 'square', 0.6),
    'epiphany': ('E5 G5 B5 E6:2 B5 E6:3', 0.14, 'triangle', 0.8),
    'lunar-new-year': ('C5 D5 E5 G5 A5 G5 A5 C6:3', 0.12, 'square', 0.6),
    'valentine': ('C5 E5 G5 B5:2 G5 C6:3', 0.13, 'triangle', 0.5),
    'carnival': ('G5 G5 - G5 A5 G5 - C6:2 x C6:2', 0.09, 'square', 0.5),
    'womens-day': ('D5 F#5 A5 D6:3', 0.15, 'triangle', 0.5),
    'pi-day': ('D#5 C5 F5 C5 G5 A#5:2', 0.11, 'square', 0.6),  # scale degrees 3 1 4 1 5 9
    'st-patrick': ('D5 E5 F#5 A5 F#5 A5 B5 D6:2', 0.1, 'triangle', 0.4),
    'holy-week': ('A4:2 C5:2 B4:2 A4:4', 0.18, 'triangle', 0.4),
    'easter': ('C5 E5 G5 C6 G5 C6 E6:3', 0.11, 'triangle', 0.6),
    'eid': ('D5 D#5 F#5 G5 A5:2 G5 F#5 D5:3', 0.13, 'triangle', 0.4),
    'pride': ('C5 D5 E5 F5 G5 A5 B5 C6:3', 0.09, 'square', 0.5),
    'hanukkah': ('E5 F5 G#5 A5 G#5 F5 E5:3', 0.14, 'triangle', 0.4),
    'kwanzaa': ('x C5 x E5 G5 x G5 A5:3', 0.12, 'square', 0.6),
    'april-fools': ('C6 B5 A#5 A5 - C5 x:2', 0.1, 'square', 0.3),
    'earth-day': ('G5 E6 - G5 E6 - D6 B5:3', 0.1, 'triangle', 0.8),
    'labor-day': ('x:2 - x:2 - C5 G5 C6:3', 0.11, 'square', 0.7),
    'galaxy-day': ('C4 G4 C5 D#5 G5 C6:4', 0.12, 'triangle', 0.3),
    'mothers-day': ('G5 E5 F5 G5 C6:2 E5 G5:3', 0.14, 'triangle', 0.4),
    'fathers-day': ('C5 G4 C5 E5:2 D5 C5:3', 0.13, 'square', 0.5),
    'san-juan': ('x x x:2 x x x:2 A5 A5 G5 A5:2', 0.1, 'square', 0.6),
    'independence': ('G4 C5 E5 G5:2 E5 G5:4', 0.12, 'square', 0.3),
    'bolivar': ('C5 C5 C5 G5:3 E5 G5:3', 0.12, 'square', 0.3),
    'programmer': ('C5 C6 C5 C6 C6 C5 C5 C6 E6:2', 0.07, 'square', 0.4),
    'ocean-voyage': ('D4:2 A4:2 D5:3 A4 F#5:4', 0.14, 'triangle', 0.3),
    'diwali': ('D5 E5 F#5 A5 B5 D6 B5 D6:3', 0.11, 'triangle', 0.6),
    'halloween': ('A4 E5 D#5 - A4 E5 D#5 - D5 G#4:4', 0.13, 'square', 0.3),
    'day-of-the-dead': ('A4 C5 E5 A5 G#5 E5 A5:3', 0.14, 'triangle', 0.4),
    'chinita': ('G5 G5 A5 G5 E5 C5 D5 E5 C5:3', 0.11, 'square', 0.6),
    'thanksgiving': ('F5 A5 C6 A5 F5:2 G5 F5:3', 0.13, 'triangle', 0.5),
    'innocents': ('C5 E5 G5 C6 - C#5 x:2', 0.1, 'square', 0.3),
    'nativity': ('G4:3 A4 G4:2 E4:6', 0.13, 'triangle', 0.3),  # Silent Night (1818)
    'christmas': ('E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5 D5 E5:4', 0.11, 'square', 0.6),  # Jingle Bells (1857)
    'spring': ('E6 G6 - E6 G6 - C7:2', 0.08, 'triangle', 0.8),
    'summer': ('G5 B5 D6 G6:3', 0.11, 'square', 0.6),
    'autumn': ('A5 F5 D5 A4:3', 0.14, 'triangle', 0.5),
    'winter': ('E6 B5 G5 E6:3', 0.14, 'triangle', 0.8),
}

if __name__ == '__main__':
    folder = os.path.dirname(os.path.abspath(__file__))
    for season, (spec, step, shape, decay) in JINGLES.items():
        random.seed(season)
        samples = render(spec, step, shape, decay)
        with wave.open(os.path.join(folder, f'season_{season}.wav'), 'wb') as out:
            out.setnchannels(1)
            out.setsampwidth(2)
            out.setframerate(RATE)
            out.writeframes(struct.pack(f'<{len(samples)}h', *(int(s * PEAK) for s in samples)))
    print(f'{len(JINGLES)} jingles written')
