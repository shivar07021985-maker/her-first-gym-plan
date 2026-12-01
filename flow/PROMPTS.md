# Google Flow (Veo) prompt pack

One clip per exercise, all in the style of the leg press clip that worked. Save each MP4 in
`flow/raw/` named exactly as the heading says (for example `catCow.mp4`), then run
`node tools/process-flow-clips.mjs`.

## Settings in Flow (same for every clip)

- Model: Veo 3 (Quality). Aspect 16:9, 1080p. Duration 8 s. Audio off.
- Reference / ingredient image: `flow/style-reference.png` (a frame from the finished leg press
  clip). Add it to every generation so the figure, skin, colours and lighting stay the same.
- Camera fixed. No text. One prompt = shared style block + the exercise block.

## Shared style block (paste first, unchanged)

> Same 3D anatomical fitness animation style as the reference image: a female figure with a dark
> ponytail and smooth light grey semi-transparent skin that shows the muscle anatomy underneath,
> like an écorché model. The working muscles glow red; every other muscle is pale grey. Gym
> equipment is dark grey and black with brushed steel rails and pads, drawn simply and realistically.
> Plain white studio background, soft shadow under the figure and equipment, soft even lighting,
> nothing else in frame. Fixed camera, no camera movement, no zoom. No text, no words, no numbers,
> no captions, no logo, no music. Slow controlled tempo, about 2 seconds down and 2 seconds up, two
> full repetitions, starting and ending in the same position so the clip loops.
> Correct form is shown visually, not with words: a thin glowing green line traces the correct spine
> and stays straight through the whole movement; a faint dotted green path shows the direction the
> body or the weight travels; the body parts that must stay still (feet, hips, lower back) glow softly
> green while they are in the right place. The guides are thin, semi-transparent and calm, so the
> body stays the focus.

## Exercise blocks

Each block has the same four parts: view and set-up, the movement, the red muscles, the guides.

### treadmill.mp4 — Incline treadmill walk
Side view. The figure walks steadily on a dark grey treadmill whose deck is tilted slightly uphill,
posture tall, eyes forward, arms swinging naturally, hands not touching the rails. Continuous
walking, no start or stop.
Highlighted red muscles: calves and front of thighs.
Guides: thin green spine line stays tall and vertical; a faint dotted path along the deck shows the
feet stepping forward; the hands glow softly green away from the rails.

### catCow.mp4 — Cat-cow
Side view. The figure is on hands and knees on a thin grey mat, hands under shoulders, knees under
hips. She slowly rounds the whole back upward into a cat stretch with the head tucked down, then
slowly lets the belly drop and lifts the head into a cow stretch, then returns to neutral.
Highlighted red muscles: the muscles along the spine and the abdominals.
Guides: a thin green line along the spine that curves up in the cat position and dips in the cow
position; soft green glow on the hands under the shoulders and knees under the hips, which never move.

### childsPose.mp4 — Child's pose
Side view, slightly from above. The figure kneels on a thin grey mat, sits the hips back onto the
heels, arms stretched forward along the floor, forehead resting down, and breathes slowly with the
ribs gently expanding and relaxing. Almost still.
Highlighted red muscles: lower back.
Guides: soft green glow where the hips rest on the heels and where the forehead rests on the mat;
a thin green line along the relaxed, rounded spine.

### openBook.mp4 — Open book
Three-quarter view from above. The figure lies on her left side on a thin grey mat, knees bent and
stacked, both arms straight out in front with palms together. The top arm lifts and sweeps in an arc
over the body to the other side, the head follows the hand, the knees stay together on the floor,
then the arm returns.
Highlighted red muscles: mid back and chest.
Guides: soft green glow on the stacked knees, which stay together on the floor; a faint dotted arc
shows the path of the top hand sweeping over to the other side.

### hipFlexorStretch.mp4 — Half-kneeling hip flexor stretch
Side view. The figure kneels on one knee on a thin grey mat with the other foot flat in front, knee
bent at ninety degrees, torso upright, hands resting on the front thigh. She tucks the pelvis under
and shifts the hips gently forward, holds, then returns.
Highlighted red muscles: the front of the hip and thigh of the kneeling leg.
Guides: thin green spine line stays upright; soft green glow at the front of the hip of the kneeling
leg where the stretch is felt; a faint dotted path shows the hips moving forward.

### ninetyNinety.mp4 — 90/90 hip switches
Three-quarter view from above. The figure sits on a thin grey mat with one shin in front and one
shin to the side, both knees bent at ninety degrees, chest tall, hands on the floor behind her.
Slowly she rotates both knees over to the other side so the legs mirror, then back.
Highlighted red muscles: glutes and the sides of the hips.
Guides: thin green spine line stays tall; a faint dotted arc shows both knees rotating over to the
other side; soft green glow on the hands behind the body.

### hamstringStretch.mp4 — Lying hamstring stretch
Side view. The figure lies on her back on a thin grey mat, one leg flat on the floor, the other leg
raised straight up with a light towel looped around the foot held in both hands. She gently pulls
the leg a little closer, holds, and releases.
Highlighted red muscles: the back of the raised thigh.
Guides: soft green glow on the leg that stays flat on the floor and on the raised knee, which stays
almost straight; a faint dotted path shows the raised leg moving gently toward the body.

### ankleRocks.mp4 — Ankle rocks
Side view. The figure stands facing a plain wall, hands on the wall, one foot forward close to the
wall. She drives the front knee forward toward the wall while the heel stays flat on the floor,
then rocks back. Repeats slowly.
Highlighted red muscles: the calf of the front leg.
Guides: soft green glow on the front heel, which never lifts; a faint dotted path shows the knee
travelling forward toward the wall and back.

### wallSlides.mp4 — Wall slides
Front view. The figure stands with her back, head and arms against a plain wall, elbows bent at
ninety degrees, forearms against the wall in a goalpost shape. She slides both arms straight up the
wall keeping wrists and elbows in contact, then slides back down and squeezes the shoulder blades.
Highlighted red muscles: shoulders and upper back.
Guides: soft green glow where the lower back, elbows and wrists touch the wall and stay in contact;
a faint dotted path shows the hands sliding straight up and down.

### deepSquatHold.mp4 — Supported deep squat
Side view. The figure holds a vertical steel pole with both hands, feet a little wider than hip
width, toes slightly out. She sits all the way down into a deep squat, heels flat, elbows gently
pressing the knees out, holds the bottom, then stands up.
Highlighted red muscles: thighs and glutes.
Guides: soft green glow on both heels, which stay flat on the floor; thin green spine line stays
long; a faint dotted path shows the hips sinking straight down between the feet.

### legPress.mp4 — Leg press (reference, already done)
Side view. The figure sits reclined in a dark grey leg press machine, back and hips on the pad, feet
flat and hip-width on the platform. She lowers the platform slowly by bending the knees to about
ninety degrees, lower back staying on the pad, then pushes it back up without locking the knees.
Highlighted red muscles: front of thighs and glutes.
Guides: a thin green line along the backrest shows the lower back and hips pressed to the pad the
whole time; soft green glow on both feet, flat and hip-width in the middle of the platform; a faint
dotted path shows the platform travelling toward the body and back; at the top the knees stay
slightly bent, never locked.

### latPulldown.mp4 — Lat pulldown
Front view. The figure sits at a dark grey lat pulldown machine, thighs under the pad, hands
gripping the wide bar overhead. She pulls the bar down to the upper chest with the elbows
travelling down and back, pauses, then lets the bar rise slowly to a full stretch.
Highlighted red muscles: the large back muscles and biceps.
Guides: thin green spine line stays tall with only a slight lean back; a faint dotted path shows
the bar travelling down to the upper chest; soft green glow on the thighs held under the pad.

### legCurl.mp4 — Seated leg curl
Side view. The figure sits in a dark grey seated leg curl machine, back against the pad, the roller
pad above the ankles, legs extended forward. She curls the heels down and back under the seat,
pauses, then returns slowly.
Highlighted red muscles: the back of the thighs.
Guides: soft green glow on the hips and back, which stay pressed to the seat and pad; a faint dotted
arc shows the heels curling down and under the seat.

### chestPress.mp4 — Chest press machine
Side view. The figure sits upright in a dark grey chest press machine with handles at mid-chest
height. She pushes the handles forward until the arms are nearly straight, then returns slowly
until a light stretch across the chest.
Highlighted red muscles: chest and triceps.
Guides: thin green spine line against the backrest; soft green glow on the shoulders, which stay
down and back against the pad; a faint dotted path shows the handles moving straight forward and back.

### gluteBridge.mp4 — Glute bridge
Side view. The figure lies on her back on a thin grey mat, knees bent, feet flat near the hips, arms
at her sides. She pushes through the heels and lifts the hips until the body forms a straight line
from shoulders to knees, squeezes at the top, then lowers slowly.
Highlighted red muscles: glutes and the back of the thighs.
Guides: a thin green line from the shoulders to the knees that becomes straight at the top of the
bridge; soft green glow on both heels pushing into the mat.

### deadBug.mp4 — Dead bug
Side view, slightly from above. The figure lies on her back on a thin grey mat with both arms
pointing to the ceiling and both knees bent over the hips. She slowly lowers the right arm overhead
and the left leg toward the floor at the same time, lower back pressed into the mat, then returns,
then the other side.
Highlighted red muscles: abdominals.
Guides: soft green glow on the lower back, which stays pressed into the mat the whole time; faint
dotted paths show the opposite arm and leg lowering toward the floor.

### boxSquat.mp4 — Box squat to bench
Side view. The figure stands in front of a dark grey flat bench, feet shoulder width, toes slightly
out, arms out in front. She pushes the hips back and sits down slowly with the chest up until she
lightly touches the bench, then stands up by pushing the floor away. Bodyweight only, no barbell.
Highlighted red muscles: thighs and glutes.
Guides: thin green spine line stays long with the chest up; a faint dotted path shows the hips
travelling back and down to the bench; soft green glow on both feet, flat and shoulder width.

### cableRow.mp4 — Seated cable row
Side view. The figure sits on a dark grey low row cable machine, feet on the footplate, knees
slightly bent, chest up, holding a V handle with arms long. She pulls the handle to the belly button
with the elbows close to the sides, squeezes the shoulder blades, then returns slowly.
Highlighted red muscles: mid back and biceps.
Guides: thin green spine line stays upright and does not rock back; a faint dotted path shows the
handle moving straight to the belly button; soft green glow on the feet braced on the footplate.

### hipAbductor.mp4 — Hip abductor machine
Front view. The figure sits in a dark grey hip abductor machine, back against the pad, knees
together against the outer pads, hands on the side handles. She pushes the knees apart slowly
against the pads, pauses at the widest point, then returns slowly.
Highlighted red muscles: the outer hips.
Guides: soft green glow on the back against the pad and the hands on the handles; faint dotted arcs
show both knees opening outward and returning slowly.

### shoulderPress.mp4 — Shoulder press machine
Front view. The figure sits in a dark grey shoulder press machine, back against the pad, handles at
about ear height. She presses the handles straight up without locking the elbows hard, then lowers
slowly to ear height.
Highlighted red muscles: shoulders and triceps.
Guides: thin green spine line stays against the backrest with no arching; a faint dotted path shows
the handles pressing straight up; at the top the elbows stay slightly bent.

### inclinePushup.mp4 — Incline push-up on a bar
Side view. The figure holds a horizontal steel bar fixed at chest height on a dark grey rack, hands
slightly wider than shoulders, body in a straight line leaning toward the bar, feet on the floor.
She lowers the chest to the bar slowly with elbows about forty-five degrees from the body, then
pushes back up.
Highlighted red muscles: chest, shoulders and triceps.
Guides: a thin green line from the head to the heels that stays perfectly straight through the
movement; a faint dotted path shows the chest moving to the bar and back; soft green glow on the
feet, which stay planted.

### birdDog.mp4 — Bird dog
Side view. The figure is on hands and knees on a thin grey mat with a flat back. She slowly reaches
the right arm straight forward and the left leg straight back at the same time, holds steady, then
returns and does the other side.
Highlighted red muscles: lower back and glutes.
Guides: a thin green line along the back that stays flat and level; soft green glow on the
supporting hand and knee, which do not move; faint dotted paths show the arm reaching forward and
the leg reaching back.

### hipHinge.mp4 — Hip hinge with a stick
Side view. The figure stands holding a light wooden stick vertically along her back so it touches
the back of the head, the upper back and the tailbone. She pushes the hips back with soft knees and
a straight back, leaning the torso forward while all three points stay in contact with the stick,
then squeezes the glutes to stand tall.
Highlighted red muscles: glutes and the back of the thighs.
Guides: the stick glows green where it touches the head, upper back and tailbone, and all three stay
in contact through the movement; a faint dotted path shows the hips travelling backward; the knees
stay softly bent.

## Checking a clip before you keep it

- The movement matches the description (right joints bend, right direction, two reps).
- Two arms, two legs, hands and feet look normal through the whole clip.
- The red muscles are the ones named; everything else stays grey.
- The green guides are thin and calm: a spine line, a dotted path, a soft glow. If they come out
  thick, cluttered or as text, re-roll with the same prompt. If two re-rolls still add words, remove
  the "Correct form is shown visually..." sentences and let the app show a short caption instead.
- The camera does not move and nothing else is in the scene.
- The first and last second look alike (makes the loop clean).

Re-rolling with the same prompt usually beats rewording it.
