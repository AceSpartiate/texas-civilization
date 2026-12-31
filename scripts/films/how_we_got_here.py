"""The opening film, "How we got here": its shots, painted with FLUX.2 klein 4B fp8 and moved with Wan 2.2 I2V (both Apache-2.0).

    python scripts/films/how_we_got_here.py rows                        CPU: the stills' rows for scripts/local-art/paint.py
    python scripts/local-art/paint.py output/film-how/rows.json --out output/film-how/raw       GPU, through the lease
    python scripts/films/how_we_got_here.py sheet                       CPU: contact sheets of the stills
    python scripts/films/animate.py output/film-how                     GPU: each picked still moved, several tries
    python scripts/films/cut.py output/film-how                         CPU: the picks timed to the narration and joined

What is said over each shot is in sim/how-we-got-here.mjs, by the same ids. docs/FILMS.md is the whole method.
"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ID, SCRIPT = 'how-we-got-here', ('sim/how-we-got-here.mjs', 'HOW_WE_GOT_HERE')
D = os.path.join(ROOT, 'output', 'film-how')
STYLE = ('Image 1 is the style reference: match its hand-painted storybook illustration, crisp dark ink outlines, warm layered brushwork and '
         'natural colors. Paint a completely new wide cinematic film frame in that style. ')
TAIL = (' Real 1800s clothing, serious and respectful, natural human proportions, each person with two arms and two legs and a clear calm '
        'face. Strong foreground, middle ground and background, dramatic natural light. No lettering, no text, no flag, no signature, no watermark, no border.')
# Painted from a landscape without people: the style picture's own settlers came out in every shot of somebody else, with beards and hats.
AGAIN = {'promise'}  # painted a third time, for its clothes
PEOPLES = {'comanche', 'karankawa', 'cherokee', 'tejanos', 'driven', 'promise', 'soldiers', 'debate'}
# id: (what is painted, how it moves)
SHOTS = {
    'comanche': ('Six Comanche warriors of the 1820s ride painted ponies in a loose line from left to right across a wide golden prairie at sunrise, seen from the side at a middle distance. Native American men with copper brown skin and clean smooth faces, no beards. Bare chests, buckskin leggings and breechcloths, long black hair in two braids wrapped in fur, one or two eagle feathers standing at the back of the bare head. They carry long lances and small round painted hide shields. No hats, no coats, no shirts, no saddles. White and brown pinto ponies with feathers in the mane. Tall grass in the near foreground, low blue hills far behind, dust lit by the low sun.',
                 'The horses walk steadily to the right through the tall grass, manes and grass moving in the wind, dust drifting in the sunlight, slow sideways camera move.'),
    'karankawa': ('A calm shallow bay on the flat Texas Gulf coast in early morning about 1820. In the foreground a tall strong Karankawa man, a Native American with copper brown skin, bare chested, clean shaven, with long loose black hair to his waist and wearing only a deerskin breechcloth, stands in a long dugout canoe and draws a very long wooden bow, aiming an arrow down into the water at a fish. Behind him in the canoe kneels a Karankawa woman with long black hair, in a skirt of deerskin and Spanish moss. On the sandy shore behind stand low round shelters of bent poles covered with hides and woven mats, thin smoke, two people. Brown pelicans on the water, marsh grass, silver morning light. No hats, no shirts, no trousers, no hills, no big trees.',
                  'The canoe drifts gently, ripples spread on the water, smoke rises from the camp, pelicans bob, marsh grass sways, slow push in.'),
    'cherokee': ('A Cherokee farm in the tall pine woods of east Texas in the 1820s: a neat log cabin with a stone chimney, a split-rail fence and a field of ripe corn. In the foreground a Cherokee woman, a Native American with copper brown skin and long straight black hair tied back, in a calico dress with ribbon trim and a red shawl, puts ears of yellow corn into a split-cane basket. Beside her stands a Cherokee man, copper brown skin, clean shaven with no beard, in a red and white patterned cloth turban with a feather, silver earrings, and a long fringed blue hunting coat with a wide woven beaded sash, holding a basket of corn. A black-haired boy runs along the fence. Warm late afternoon light.',
                 'The woman lays an ear of corn in the basket, the man walks a few steps, corn leaves and pines sway, chimney smoke drifts, warm light flickers.'),
    'tejanos': ('Tejano ranchers of San Antonio in the 1820s: two Mexican vaqueros with brown skin and black moustaches ride horses beside a herd of longhorn cattle on a dusty road, coming toward the viewer. They wear wide flat-brimmed black hats over a red head scarf, short dark blue embroidered jackets, white shirts, a bright red sash at the waist, and leather trousers open at the side with silver buttons; a coiled rawhide rope on each saddle. Behind them a plaza of low flat-roofed white plastered houses and one white stone church with a low dome and a square bell tower. Mesquite and prickly pear at the roadside, golden evening light, flat country.',
                'The riders and the cattle walk forward along the road, dust rises gold in the light, hats and tails move, slow camera drift backward.'),
    'independence': ('A Mexican town plaza in 1821, at dusk, full of celebrating townspeople: women in shawls and long skirts, men in wide hats and serapes, children on '
                     'shoulders, all lit warmly by lanterns and a bonfire. In the middle ground a white stone church with its bell tower, the bells swinging. Garlands of paper '
                     'flowers hang across the square. Deep blue evening sky.',
                     'The church bells swing, people wave hats and cheer, the bonfire and lanterns flicker, garlands sway, sparks rise, slow upward camera move.'),
    'settlers': ('Two covered ox wagons ford a shallow Texas river in the 1820s, coming toward the viewer. A man with a long stick walks knee-deep beside the first pair of '
                 'oxen, a woman and two children sit on the wagon seat. Big cypress trees on both banks, sunlight on the splashing water, a rolling prairie '
                 'beyond the far bank.',
                 'The oxen pull the wagon forward through the water, water splashes and flows round the wheels, the man wades beside them, sunlight glitters on the river, leaves move.'),
    'promise': ("Inside a plain white plastered office with a thick wooden shutter in Texas about 1825. On the left stands a young American settler with thick shoulder-length brown hair and long sideburns, in a loose white linen shirt with full sleeves, a long brown waistcoat with brass buttons and a black silk cloth wound round his neck. He signs a paper with a long white feather quill at a heavy Spanish wooden table. Across the table on the right sits a Mexican land official with black hair, long sideburns and a moustache, in a dark blue tailcoat with a tall stiff red collar and a white cravat, watching him sign. Behind the table stand the settler's wife in a white ruffled day cap tied under the chin, a long high-waisted flowered dress and a plaid shawl, and a small barefoot girl in a long white smock. A tallow candle, an ink pot, rolled parchment maps, a small wooden crucifix on the wall. A bright window at the left throws a beam of light with dust in it. Costume of a Jane Austen novel: no khaki, no overalls, no pockets on the shirt, no hats.",
                'The settler slowly signs the paper with the pen, the official nods, dust floats in the beam of window light, the candle flame flickers, slow push in.'),
    'driven': ('A sad gray evening on the flat Texas Gulf coast in the 1820s. In the foreground a Karankawa family walks away along the empty beach, seen from behind: a tall Native American man, bare back, copper brown skin, long loose black hair to his waist, deerskin breechcloth, a long bow in his hand; a woman with long black hair in a deerskin skirt, a baby on her back; and a small bare-legged boy holding her hand. They carry bundles of hides. Far behind on a low dune stand five small dark figures of armed settlers in hats with long rifles, watching. The bent poles of an abandoned shelter and a cold fire at the side. Heavy clouds, wind in the dune grass. No hats or trousers on the family, no hills, no trees.',
               'The family walks slowly away along the beach, the wind blows their hair and the dune grass, waves wash in, heavy clouds move, the armed men stand still.'),
    'cotton': ('A cotton field in Texas in the 1820s under a heavy overcast sky. In the foreground an enslaved Black woman in a plain worn dress and head wrap bends to pick white cotton '
               'into a long sack, her face tired and dignified; beside her an enslaved Black man in a worn shirt carries a full basket on his shoulder. More workers in the rows '
               'behind them. Far off, a man on a horse watches, and a white farmhouse stands on the rise.',
               'The woman picks cotton and puts it in her sack, the man walks slowly with the basket, cotton plants sway, clouds move, the rider far off sits still.'),
    'quarters': ('Dusk outside a small rough log cabin on a Texas cotton farm in the 1820s. An enslaved Black family sits close together on the step: a mother with her arm round a '
                 'young daughter, and the father beside them looking out into the evening. A small cooking fire glows in front of them and lights their faces. Rows of cotton fade '
                 'into the dark blue dusk behind the cabin.',
                 'The small fire flickers and lights their faces, smoke rises, the mother draws her daughter closer, the father turns his head to look out, slow push in.'),
    'soldiers': ('A column of Mexican army soldiers of 1830 marches along a flat sandy coast road toward the viewer. Mexican men with brown skin, black hair and moustaches. Each wears a tall straight black leather shako, a cylinder-shaped army hat with no brim, only a small front visor, a round brass plate and a small red pompom on top; a dark blue wool tailcoat with a red collar and red cuffs, white crossbelts, white trousers, and carries a musket on the shoulder. In front an officer with a black bicorne hat and gold epaulettes rides a brown horse. Behind them a wide shallow bay with one two-masted sailing ship at anchor and, on a low grassy bank, a long low new red brick fort with plain walls. Perfectly flat Gulf coast land, marsh grass, hazy summer light, tall white clouds, dust round their boots. No cowboy hats, no wide brims, no cliffs, no hills, no towers, no castle.',
                 'The soldiers march forward in step, dust rises round their boots, the officer\'s horse walks ahead, the ship rocks on the bay, slow camera move backward.'),
    'austin': ('A stone prison cell in Mexico City in 1834. A slim man of forty with dark wavy hair, in a worn black coat and white collar, sits alone at a small table with a paper and '
               'a pen, looking up at one small high barred window. A single beam of cold light falls across him from the window; the rest of the cell is dark blue shadow.',
               'The man lowers his eyes to the paper and writes slowly with his pen, line after line, then stops and looks up at the window again. The beam of light brightens a little. Slow push in toward the table.'),
    'santa-anna': ('A Mexican general of forty with dark hair and long sideburns, in a dark blue coat with a red collar, gold braid and gold epaulettes, sits on a tall white horse '
                   'on a hill in the foreground, seen from the side. In the valley below him, long lines of soldiers in blue march toward a walled town with smoke rising from it. '
                   'Stormy orange evening sky.',
                   'The white horse tosses its head and shifts, the general looks out over the valley, the lines of soldiers march far below, smoke rises from the town, storm clouds move.'),
    'debate': ('Night inside a rough log cabin in Texas, 1835. Eight settlers argue round a plank table lit by three tallow candles in tin holders and a stone fireplace. On the left a young man in a fringed buckskin hunting shirt stands and points toward the door. Beside him a Tejano man, brown skin, black hair and moustache, in a short dark embroidered jacket with a red sash, leans on the table with both hands. On the right an older man with white hair and long sideburns, in a high-collared 1830s tailcoat and a white cravat wound round his neck, folds his arms and shakes his head. A woman in a white ruffled cap, a long high-waisted dress and a shawl holds a baby and looks worried. A long flintlock rifle and a powder horn hang over the fireplace. Warm candle light on the faces, deep shadows. Clothes of the 1830s only: no neckties, no modern shirts, no fedoras, no glass lantern, no picture on the wall.',
               'The standing man talks and points, the other shakes his head with open hands, the lantern flame flickers and moves the shadows, the woman rocks the baby, slow push in.'),
    'cannon': ('A small old iron cannon, its barrel only as long as a man\'s arm, rests on a rough wooden cart with solid wooden wheels under a big peach tree on a Texas farm at dawn. Three '
               'settlers in hats and rolled sleeves stand round it, one with his hand on the barrel, all looking toward the river, where far off on the other bank small '
               'Mexican horsemen have stopped. Morning mist, golden light through the leaves.',
               'Morning mist drifts, leaves move in the wind, the man slowly runs his hand along the cannon and all three look toward the river, the far horses shift, slow push in.'),
}


def rows():
    os.makedirs(os.path.join(D, 'refs'), exist_ok=True)
    land = os.path.join(D, 'refs', 'style.png')
    im = Image.open(os.path.join(ROOT, 'public', 'assets', 'creation-title-landscape.png')).convert('RGB')
    im.thumbnail((1360, 768))
    im.save(land)
    import glob
    country = os.path.join(D, 'refs', 'country.png')
    im = Image.open(glob.glob(os.path.join(ROOT, 'docs', 'art-sources', 'scenes-cards-2026-12-29', 'raw', '*.png'))[0]).convert('RGB')
    im.save(country)
    out = [{'name': n, 'model': 'klein4b', 'prompt': STYLE + p + TAIL, 'refs': [country if n in PEOPLES else land], 'width': 1360, 'height': 768, 'seeds': list(range(21, 27) if n in AGAIN else range(11, 17) if n in PEOPLES else range(1, 7))} for n, (p, _) in SHOTS.items()]
    json.dump(out, open(os.path.join(D, 'rows.json'), 'w', encoding='utf8'), indent=1)
    print(len(out), 'shots')


def sheet():
    import glob
    names = list(SHOTS)
    for part in range(0, len(names), 4):
        some = names[part:part + 4]
        im = Image.new('RGB', (3 * 600, len(some) * 2 * 339))
        for r, n in enumerate(some):
            for i, f in enumerate(sorted(glob.glob(os.path.join(D, 'raw', n, f'{n}-s*_*.png')), key=os.path.getmtime)[-6:]):
                im.paste(Image.open(f).convert('RGB').resize((600, 339)), ((i % 3) * 600, (r * 2 + i // 3) * 339))
        im.save(os.path.join(D, f'sheet-{part // 4 + 1}.jpg'), quality=86)


if __name__ == '__main__':
    {'rows': rows, 'sheet': sheet}[sys.argv[1]]()
