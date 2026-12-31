"""The ending's films: what became of the family, and "What came next". Painted with FLUX.2 klein 4B fp8, moved with Wan 2.2 I2V (both Apache-2.0).

    python scripts/films/endings.py rows [shot,shot --seeds 7-12]      CPU: the stills' rows for scripts/local-art/paint.py
    python scripts/films/endings.py sheet                              CPU: contact sheets of the stills

What is said over each shot is in sim/what-came-next.mjs, by the same ids. docs/FILMS.md is the whole method, scripts/films/how_we_got_here.py the first.
"""
import glob
import json
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from how_we_got_here import ROOT, STYLE, TAIL  # noqa: E402

SCRIPT = ('sim/what-came-next.mjs', 'ENDING_SHOTS')
D = os.path.join(ROOT, 'output', 'film-endings')
# Nobody near is painted in a family's own part: the family on the screen a moment ago was the student's, and these are not its faces.
EMPTY = ' No people anywhere.'
SHOTS = {
    'home-house': ('A small Texas log cabin with a stick-and-mud chimney and a covered porch stands whole in a green clearing at sunrise in April. Blue smoke curls from the chimney, '
                   'wildflowers grow by a split rail fence, a loaded ox wagon with a white canvas cover has stopped at the gate. Warm golden light.' + EMPTY,
                   'The parked wagon stands still with its wheels locked. Only the chimney smoke curls slowly upward and the wildflowers and grass sway in a light wind. The camera is fixed, nobody comes.'),
    'home-field': ('A wide weedy Texas corn field in late spring seen from low in the furrows, fresh turned dark earth in the foreground with tiny green corn shoots. Far away, very small, '
                   'a man guides a wooden plow behind one ox and a woman in a bonnet walks after him dropping seed. Big morning sky, line of oaks behind.',
                   'The far ox and plow move slowly along the field, the woman follows, corn shoots tremble in the wind, clouds drift.'),
    'burned-ashes': ('A lone stone chimney stands among black charred logs and gray ashes where a Texas log cabin burned down, in a green spring clearing. A broken iron pot lies in the ashes, '
                     'a few thin threads of smoke rise, a split rail fence is half burned. Gray overcast morning.' + EMPTY,
                     'The logs, the chimney and the heavy iron pot lie perfectly still where they are. Only thin smoke rises slowly from the ashes and the grass moves a little in the wind. The camera is fixed, nobody comes.'),
    'burned-raise': ('In a green Texas clearing, the low walls of a new small log cabin stand only four logs high with no roof, built of rough gray-brown logs with the bark still on and pale cut ends. Beside it a white canvas tent and a cooking fire. An axe is stuck in a stump, wood chips lie all round, more rough logs wait in a pile. Two men of the 1830s in loose white linen shirts, suspenders and wide felt hats lift one end of a log onto the wall. Hopeful late afternoon light.',
                     'The two men slowly lift the log up onto the wall, the cooking fire flickers and smokes, the tent canvas moves in the wind.'),
    'lost-table': ('Inside a dark Texas log cabin at night, a plain plank table laid with tin plates and one tallow candle burning. One wooden chair is pulled out a little and empty, '
                   'the tin plate in front of it turned face down. Warm candle light on the logs, deep brown shadows, a small window with blue night.' + EMPTY,
                   'An empty room, nobody there, nobody comes in. The table, the plate and the chair stand perfectly still. Only the small candle flame flickers and its warm light trembles on the log wall. The camera is fixed.'),
    'lost-grave': ('One plain wooden plank grave marker with nothing written on it stands in a low mound of earth with a handful of bluebonnets laid on it, under a huge spreading live oak hung with moss. '
                   'Golden evening light through the branches, a far cabin with one lit window.' + EMPTY,
                   'The solid wooden grave marker stands perfectly still. Only the hanging moss and the leaves sway gently in the evening wind. The camera is fixed, nobody comes.'),
    'land-survey': ('A wide view of a vast empty rolling Texas prairie of tall grass and wildflowers in 1836, two small land surveyors far off in the middle distance. One, in a long black tailcoat, tall beaver hat and high boots, bends over a small brass compass on a single wooden staff; the other, in a fringed buckskin hunting shirt and wide felt hat, holds the end of a long iron chain that lies through the grass between them. A saddled horse waits. Huge blue sky with white clouds, a line of far hills.',
                    'Wind runs in waves through the tall grass, the man bends to look over the compass, the far man pulls the chain tight, clouds drift.'),
    'land-camp': ('A peaceful Caddo village on a river bank at dusk, seen from far across the water: tall round beehive-shaped houses thatched all over with golden grass down to the ground, pointed at the top like haystacks, each with one small dark doorway and no windows and no wooden walls. Cooking fires glow between the houses, thin smoke rises, horses graze, small corn gardens beside the houses. Nobody near. Purple and orange evening sky mirrored in the river. No people in the foreground.',
                  'Smoke rises from the cooking fires, the firelight flickers, the river shimmers, horses lower their heads to graze.'),
    'nobody-road': ('An abandoned wooden wagon with a torn white canvas cover stands tilted with one wheel deep in the mud beside a flooded Texas road in heavy rain. A wooden chest lies open on the ground. Dark pines, gray sky, '
                    'puddles full of rain.' + EMPTY,
                    'Rain falls hard into the puddles, the torn canvas flaps in the wind, dark clouds move over the pines.'),
    'nobody-path': ('An old wagon path through tall unmown Texas grass, almost grown over, leads through a broken split rail gate into wide empty fields gone to weeds and wildflowers. No buildings. Pale misty morning, still and lonely, '
                    'a single crow on the gate post.' + EMPTY,
                    'Tall grass sways across the path, mist drifts past, the crow turns its head on the gate post. Slow push in along the path.'),
    'next-san-jacinto': ('April 1836, under a huge live oak hung with moss. A big wounded general with brown hair and long sideburns, in a dark 1830s tailcoat, white neckcloth and pale breeches, lies on a gray blanket propped against the tree roots, one bare ankle wrapped in white bandage. Before him stands a captured Mexican general, black hair, straight and proud, in a loose blue linen jacket over a white shirt and wide white linen trousers, his cap held in both hands. Behind them a few rough Texan volunteers in fringed buckskin hunting shirts, old black tailcoats and battered beaver hats lean on long flintlock rifles. Morning light through the leaves.',
                         'The wounded man lifts his hand and speaks, the prisoner bows his head a little, the soldiers behind lean in to look, moss sways in the branches.'),
    'next-republic': ('Autumn 1836, the mud street of a raw new Texas town in pine woods. A crowd seen from behind stands before a plain long one-story wooden house with a gallery, used as a capitol: men in tall black beaver hats and long tailcoats, others in fringed buckskin and wide felt hats, women in full ankle-long calico skirts, shawls and deep white sunbonnets, small children. On the gallery a man in a black tailcoat and white neckcloth reads aloud from a paper. Tree stumps in the street, saddled horses at a rail.',
                      'The man on the porch reads and turns the page, hats and bonnets in the crowd stir, a child is lifted up to see, smoke drifts from a chimney.'),
    'next-slavery': ('A family of enslaved Black Americans in Texas in 1836, all with dark brown skin: a father, a mother with a white headwrap holding a baby, and a daughter of ten with her hair in braids. Dignified and serious, in plain worn homespun work clothes, they stand close together before the door of a small rough log cabin at gray dawn, looking out over a wide field of low cotton bushes covered with fluffy white cotton bolls in long rows. Mist over the field, cold blue light, a faint warm light from the fire inside.',
                     'The mother rocks the small child, the father looks out over the field, mist drifts across the rows, firelight flickers inside the doorway.'),
    'next-tejanos': ('A Tejano family in Texas in 1840 leaves its old white stone house. In front of the door stands a Mexican carreta, a small cart with two huge solid round wooden wheels without spokes, with two brown oxen yoked before it, piled with bundles, a chair and a wooden chest. The father, black hair and mustache, in a short dark embroidered jacket, red sash and wide flat black hat, ties down the load. The mother with a long dark rebozo shawl over her hair holds a small child by the hand. A grandmother in a black shawl looks back at the open door. Late sad golden light, a far mission bell tower.',
                     'The father lifts a bundle onto the cart, the old woman looks back at the house, the ox shifts and swings its tail, dust blows in the light.'),
    'next-cherokee': ('Cherokee people in East Texas in 1839 forced to leave their farms walk away in a long line along a forest road, seen from the side. They have brown skin and long straight black hair. The men wear bright patterned cloth turbans wrapped round their heads, long belted calico hunting coats with woven sashes, and leggings. The women, black hair tied back, no hats, wear long red and blue calico dresses and carry bundles and babies on their backs in blankets. One packhorse. Behind them low log cabins and a ripe corn field, dark smoke rising. Tall pines, hazy summer evening, sorrowful and dignified.',
                      'The families walk slowly along the road, a woman looks back over her shoulder, the packhorse nods its head, smoke rises beyond the trees.'),
    'next-state': ('A Texas river landing in 1845 on a bright clear morning. In front, a single line of three canvas-covered wagons each drawn by a pair of oxen rolls along a dirt road toward a small growing town of new board houses, a store with barrels on its porch and one white church steeple. At the landing lies a small white wooden river steamboat with a big red side paddle wheel and two thin black chimneys. Men in wide felt hats and long coats, women in full long skirts and sunbonnets walk beside the wagons.',
                   'The ox wagons roll slowly forward, people walk beside them, smoke rises from the steamboat\'s chimneys, the river glitters.'),
    'next-real': ('Sunrise over a wide quiet Texas river with cypress trees and drifting mist, an old rail fence and a field of bluebonnets in the foreground, white egrets standing in the shallows. Peaceful, vast golden sky.' + EMPTY,
                  'Mist drifts over the water, an egret takes a slow step, bluebonnets sway, the sun rises and the light spreads across the river. Slow pull back.'),
}
PARTS = {f'ending-{p}': [s for s in SHOTS if s.startswith(f'{p}-')] for p in ('home', 'burned', 'lost', 'land', 'nobody', 'next')}
HOST = {'ending-next'}   # only the shared part is ever played to the room
PEOPLES = {'land-camp', 'land-survey', 'next-tejanos', 'next-cherokee', 'next-slavery', 'next-san-jacinto', 'next-republic', 'next-state'}   # painted from a landscape without people (docs/FILMS.md)


def rows(only='', seeds='1-6'):
    refs = os.path.join(D, 'refs')
    os.makedirs(refs, exist_ok=True)
    land, country = os.path.join(refs, 'style.png'), os.path.join(refs, 'country.png')
    im = Image.open(os.path.join(ROOT, 'public', 'assets', 'creation-title-landscape.png')).convert('RGB')
    im.thumbnail((1360, 768))
    im.save(land)
    Image.open(glob.glob(os.path.join(ROOT, 'docs', 'art-sources', 'scenes-cards-2026-12-29', 'raw', '*.png'))[0]).convert('RGB').save(country)
    low, high = map(int, seeds.split('-'))
    out = [{'name': n, 'model': 'klein4b', 'prompt': STYLE + p + (TAIL if EMPTY not in p else TAIL[TAIL.index(' Strong foreground'):]), 'refs': [country if n in PEOPLES or EMPTY in p else land],
            'width': 1360, 'height': 768, 'seeds': list(range(low, high + 1))} for n, (p, _) in SHOTS.items() if not only or n in only.split(',')]
    json.dump(out, open(os.path.join(D, 'rows.json'), 'w', encoding='utf8'), indent=1)
    print(len(out), 'shots')


def sheet():
    names = list(SHOTS)
    for part in range(0, len(names), 4):
        some = names[part:part + 4]
        im = Image.new('RGB', (3 * 600, len(some) * 2 * 339))
        for r, n in enumerate(some):
            for i, f in enumerate(sorted(glob.glob(os.path.join(D, 'raw', n, f'{n}-s*_*.png')), key=os.path.getmtime)[-6:]):
                im.paste(Image.open(f).convert('RGB').resize((600, 339)), ((i % 3) * 600, (r * 2 + i // 3) * 339))
        im.save(os.path.join(D, f'sheet-{part // 4 + 1}.jpg'), quality=86)


if __name__ == '__main__':
    {'rows': rows, 'sheet': sheet}[sys.argv[1]](*sys.argv[2:])
